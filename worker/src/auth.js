/**
 * XÁC THỰC FIREBASE ID TOKEN TRONG WORKER (không dùng Admin SDK, không cần API Key).
 *
 * Làm đúng các bước của hướng dẫn chính thức "Verify ID tokens using a third-party JWT library" (Firebase):
 *  – header: alg = "RS256", kid là một khoá đang được Google công bố tại CERTS_URL;
 *  – payload: exp ở tương lai, iat ở quá khứ, aud = mã dự án Firebase, iss = "https://securetoken.google.com/<mã dự án>",
 *    sub (uid) là chuỗi không rỗng, auth_time ở quá khứ;
 *  – chữ kí RSASSA-PKCS1-v1_5 + SHA-256 được kiểm bằng khoá công khai trong chứng chỉ X.509 tương ứng với kid.
 * Bộ khoá được giữ trong bộ nhớ theo Cache-Control (max-age) của Google; gặp kid lạ thì tải lại (tối đa 1 lần / phút).
 *
 * GIỚI HẠN (ghi rõ, không giả vờ): cách này KHÔNG phát hiện token đã bị thu hồi (revoke), tài khoản bị vô hiệu hoá hay đã
 * bị xoá trong lúc token còn hạn (tối đa 1 giờ). Đây không phải verifyIdToken(token, checkRevoked = true) của Admin SDK.
 * Thêm: từ chối tài khoản ẩn danh (anonymous) – MathKids chỉ dùng email + mật khẩu.
 */
export const CERTS_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

const CLOCK_SKEW_SEC = 60;
const MIN_CACHE_MS = 5 * 60 * 1000;
const MAX_CACHE_MS = 6 * 60 * 60 * 1000;
const STALE_OK_MS = 24 * 60 * 60 * 1000;
const FORCE_REFRESH_GAP_MS = 60 * 1000;

/** code: 'malformed' | 'invalid' | 'expired' | 'unverified' | 'unavailable' */
export class AuthError extends Error {
  constructor(code) {
    super(code);
    this.name = 'AuthError';
    this.code = code;
  }
}

let keyCache = { keys: null, expiresAt: 0, fetchedAt: 0 };
let pendingLoad = null;
let lastForcedAt = -Infinity;

/** Chỉ dùng trong kiểm thử: xoá bộ nhớ khoá. */
export function resetAuthCache() {
  keyCache = { keys: null, expiresAt: 0, fetchedAt: 0 };
  pendingLoad = null;
  lastForcedAt = -Infinity;
}

/* ---------------- base64 ---------------- */

export function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function base64UrlToBytes(s) {
  if (typeof s !== 'string' || !/^[A-Za-z0-9_-]*$/.test(s)) throw new AuthError('malformed');
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
  return base64ToBytes(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
}

function decodeJsonPart(s) {
  const obj = JSON.parse(new TextDecoder().decode(base64UrlToBytes(s)));
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new AuthError('malformed');
  return obj;
}

/* ---------------- Chứng chỉ X.509 (DER) → khoá công khai (SubjectPublicKeyInfo) ---------------- */

function readTlv(bytes, offset) {
  if (offset + 2 > bytes.length) throw new Error('der');
  const tag = bytes[offset];
  let len = bytes[offset + 1];
  let head = 2;
  if (len & 0x80) {
    const n = len & 0x7f;
    if (n < 1 || n > 4 || offset + 2 + n > bytes.length) throw new Error('der');
    len = 0;
    for (let i = 0; i < n; i++) len = len * 256 + bytes[offset + 2 + i];
    head += n;
  }
  const end = offset + head + len;
  if (end > bytes.length) throw new Error('der');
  return { tag, start: offset, body: offset + head, end };
}

function childrenOf(bytes, tlv) {
  const out = [];
  for (let p = tlv.body; p < tlv.end;) {
    const c = readTlv(bytes, p);
    out.push(c);
    p = c.end;
  }
  return out;
}

export function pemToDer(pem) {
  const m = /-----BEGIN CERTIFICATE-----([\s\S]+?)-----END CERTIFICATE-----/.exec(String(pem));
  if (!m) throw new Error('pem');
  return base64ToBytes(m[1].replace(/\s+/g, ''));
}

/**
 * Certificate ::= SEQUENCE { tbsCertificate, signatureAlgorithm, signature }
 * tbsCertificate ::= SEQUENCE { [0] version (tuỳ chọn), serialNumber, signature, issuer, validity, subject,
 *                               subjectPublicKeyInfo, … }
 */
export function spkiFromCertificate(der) {
  const cert = readTlv(der, 0);
  if (cert.tag !== 0x30) throw new Error('der');
  const [tbs] = childrenOf(der, cert);
  if (!tbs || tbs.tag !== 0x30) throw new Error('der');
  const items = childrenOf(der, tbs);
  const skip = items[0]?.tag === 0xa0 ? 1 : 0;
  const spki = items[skip + 5];
  if (!spki || spki.tag !== 0x30) throw new Error('der');
  return der.slice(spki.start, spki.end);
}

/* ---------------- Bộ khoá của Google ---------------- */

function maxAgeMs(cacheControl) {
  const m = /max-age=(\d+)/i.exec(cacheControl || '');
  return m ? Number(m[1]) * 1000 : 0;
}

async function loadKeys(fetchImpl, now) {
  let res;
  try {
    res = await fetchImpl(CERTS_URL, { headers: { Accept: 'application/json' } });
  } catch {
    throw new AuthError('unavailable');
  }
  if (!res || !res.ok) throw new AuthError('unavailable');
  let certs;
  try { certs = await res.json(); } catch { throw new AuthError('unavailable'); }
  const keys = new Map();
  for (const [kid, pem] of Object.entries(certs && typeof certs === 'object' ? certs : {})) {
    if (typeof pem !== 'string') continue;
    try {
      const spki = spkiFromCertificate(pemToDer(pem));
      keys.set(kid, await crypto.subtle.importKey('spki', spki, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']));
    } catch { /* bỏ qua chứng chỉ không đọc được */ }
  }
  if (!keys.size) throw new AuthError('unavailable');
  const ttl = Math.min(MAX_CACHE_MS, Math.max(MIN_CACHE_MS, maxAgeMs(res.headers?.get?.('Cache-Control'))));
  keyCache = { keys, expiresAt: now + ttl, fetchedAt: now };
  return keys;
}

async function getKeys({ fetchImpl, now, force = false }) {
  if (!force && keyCache.keys && now < keyCache.expiresAt) return keyCache.keys;
  if (!pendingLoad) pendingLoad = loadKeys(fetchImpl, now).finally(() => { pendingLoad = null; });
  try {
    return await pendingLoad;
  } catch (e) {
    // Tạm thời không tải được: dùng bộ khoá cũ nếu chưa quá 24 giờ (Google công bố khoá mới trước khi dùng)
    if (keyCache.keys && now - keyCache.fetchedAt < STALE_OK_MS) return keyCache.keys;
    throw e instanceof AuthError ? e : new AuthError('unavailable');
  }
}

/* ---------------- Kiểm tra token ---------------- */

const isNum = (x) => typeof x === 'number' && Number.isFinite(x);

/**
 * @returns {Promise<{ uid: string }>}
 * @throws {AuthError}
 */
export async function verifyFirebaseToken(token, { projectId, now = Date.now(), fetchImpl, requireVerifiedEmail = false }) {
  if (typeof token !== 'string' || token.length < 20 || token.length > 4096) throw new AuthError('malformed');
  const parts = token.split('.');
  if (parts.length !== 3 || parts.some((p) => !p)) throw new AuthError('malformed');
  let header;
  let payload;
  try {
    header = decodeJsonPart(parts[0]);
    payload = decodeJsonPart(parts[1]);
  } catch {
    throw new AuthError('malformed');
  }
  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid) throw new AuthError('invalid');

  const nowSec = Math.floor(now / 1000);
  if (!projectId || payload.aud !== projectId) throw new AuthError('invalid');
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) throw new AuthError('invalid');
  if (typeof payload.sub !== 'string' || !payload.sub || payload.sub.length > 128) throw new AuthError('invalid');
  if (!isNum(payload.iat) || payload.iat > nowSec + CLOCK_SKEW_SEC) throw new AuthError('invalid');
  if (!isNum(payload.auth_time) || payload.auth_time > nowSec + CLOCK_SKEW_SEC) throw new AuthError('invalid');
  if (!isNum(payload.exp)) throw new AuthError('invalid');
  if (payload.firebase?.sign_in_provider === 'anonymous') throw new AuthError('invalid');

  let keys = await getKeys({ fetchImpl, now });
  let key = keys.get(header.kid);
  if (!key && now - lastForcedAt >= FORCE_REFRESH_GAP_MS) {
    lastForcedAt = now;
    keys = await getKeys({ fetchImpl, now, force: true });
    key = keys.get(header.kid);
  }
  if (!key) throw new AuthError('invalid');

  let ok = false;
  try {
    ok = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      key,
      base64UrlToBytes(parts[2]),
      new TextEncoder().encode(`${parts[0]}.${parts[1]}`),
    );
  } catch {
    ok = false;
  }
  if (!ok) throw new AuthError('invalid');
  // Chữ kí đúng rồi mới báo "hết hạn" (để website làm mới token và thử lại đúng một lần)
  if (payload.exp <= nowSec) throw new AuthError('expired');
  if (requireVerifiedEmail && payload.email_verified !== true) throw new AuthError('unverified');
  return { uid: payload.sub };
}
