// Bộ công cụ kiểm thử Worker AI (không cần mạng, không cần Cloudflare):
//  – D1 giả lập bằng SQLite có sẵn trong Node (node:sqlite) + đúng schema của worker/schema.sql;
//  – binding AI giả lập (ghi lại đầu vào gửi cho mô hình);
//  – khoá RSA sinh khi chạy test + "chứng chỉ" X.509 tối giản chứa khoá công khai (Worker chỉ đọc khoá công khai),
//    để kí Firebase ID Token thử nghiệm đúng định dạng RS256 / kid.
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { generateKeyPairSync, sign } from 'node:crypto';

export const PROJECT = 'mathkids-190ad';
export const T0 = Date.UTC(2026, 11, 13, 3, 0, 0); // 10:00 sáng 13/12/2026 giờ Việt Nam
export const SCHEMA = readFileSync(new URL('../../worker/schema.sql', import.meta.url), 'utf8');

/* ---------------- D1 giả lập ---------------- */
export function createFakeD1() {
  const db = new DatabaseSync(':memory:');
  db.exec(SCHEMA);
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    // D1 dùng tham số đánh số ?1, ?2…: đổi về dạng ? theo đúng thứ tự xuất hiện
    _expand() {
      const vals = [];
      const q = sql.replace(/\?(\d+)/g, (_, n) => { vals.push(args[Number(n) - 1]); return '?'; });
      return [db.prepare(q), vals];
    },
    async first(col) {
      const [s, v] = this._expand();
      const row = s.get(...v);
      if (row === undefined) return null;
      return col ? row[col] : { ...row };
    },
    async all() {
      const [s, v] = this._expand();
      return { success: true, results: s.all(...v).map((r) => ({ ...r })) };
    },
    async run() {
      const [s, v] = this._expand();
      const r = s.run(...v);
      return { success: true, meta: { changes: Number(r.changes) } };
    },
    _runSync() {
      const [s, v] = this._expand();
      return s.run(...v);
    },
  });
  return {
    prepare: (sql) => stmt(sql),
    async batch(list) {
      db.exec('BEGIN');
      try {
        list.forEach((s) => s._runSync());
        db.exec('COMMIT');
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
      return list.map(() => ({ success: true }));
    },
    rows: (table) => db.prepare(`SELECT * FROM ${table}`).all().map((r) => ({ ...r })),
    exec: (sql) => db.exec(sql),
  };
}

/* ---------------- Workers AI giả lập ---------------- */
export const okResult = (content = 'Chào em! Mình cùng tính nhé: 7 + 5 = 12.', usage = { prompt_tokens: 800, completion_tokens: 120, total_tokens: 920 }) => ({
  id: 'x', object: 'chat.completion', choices: [{ index: 0, message: { role: 'assistant', content }, finish_reason: 'stop' }], ...(usage ? { usage } : {}),
});

export function fakeAI(impl) {
  const calls = [];
  return {
    calls,
    async run(model, input) {
      calls.push({ model, input });
      return impl ? impl(model, input, calls.length) : okResult();
    },
  };
}

export const delay = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------------- Khoá, chứng chỉ, token ---------------- */
function derLen(n) {
  if (n < 128) return [n];
  const bytes = [];
  while (n > 0) { bytes.unshift(n & 0xff); n = Math.floor(n / 256); }
  return [0x80 | bytes.length, ...bytes];
}
const der = (tag, content) => Buffer.concat([Buffer.from([tag, ...derLen(content.length)]), content]);
const seq = (...parts) => der(0x30, Buffer.concat(parts));

/** Chứng chỉ X.509 tối giản (đúng cấu trúc, chữ kí rỗng) bọc một khoá công khai SPKI. */
export function fakeCertPem(spkiDer) {
  const version = der(0xa0, der(0x02, Buffer.from([2])));
  const serial = der(0x02, Buffer.from([1]));
  const alg = seq(der(0x06, Buffer.from([0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x0b])), Buffer.from([0x05, 0x00]));
  const name = seq();
  const validity = seq(der(0x17, Buffer.from('260101000000Z')), der(0x17, Buffer.from('360101000000Z')));
  const tbs = seq(version, serial, alg, name, validity, name, spkiDer);
  const cert = seq(tbs, alg, der(0x03, Buffer.from([0x00, 0x00])));
  return `-----BEGIN CERTIFICATE-----\n${cert.toString('base64').match(/.{1,64}/g).join('\n')}\n-----END CERTIFICATE-----\n`;
}

export function makeSigner(kid) {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  return { kid, pem: fakeCertPem(publicKey.export({ type: 'spki', format: 'der' })), privateKey, spki: publicKey.export({ type: 'spki', format: 'der' }) };
}

const b64u = (x) => Buffer.from(x).toString('base64url');

/** Firebase ID Token thử nghiệm. `now` = đồng hồ giả của Worker; claims ghi đè trường mặc định (undefined = bỏ trường). */
export function mintToken(signer, { now = T0, header = {}, signWith, ...claims } = {}) {
  const sec = Math.floor(now / 1000);
  const h = { alg: 'RS256', kid: signer.kid, typ: 'JWT', ...header };
  const p = {
    iss: `https://securetoken.google.com/${PROJECT}`, aud: PROJECT, sub: 'uid-test-123', iat: sec - 10, auth_time: sec - 100,
    exp: sec + 3600, email: 'hocsinh@example.com', email_verified: false, firebase: { sign_in_provider: 'password' }, ...claims,
  };
  for (const k of Object.keys(p)) if (p[k] === undefined) delete p[k];
  const data = `${b64u(JSON.stringify(h))}.${b64u(JSON.stringify(p))}`;
  return `${data}.${b64u(sign('sha256', Buffer.from(data), (signWith || signer).privateKey))}`;
}

/** fetch giả cho địa chỉ chứng chỉ của Google (danh sách signer có thể thay đổi giữa chừng). */
export function certFetch(signers, { maxAge = 3600, fail = false } = {}) {
  const f = async (url) => {
    f.calls.push(String(url));
    if (f.fail) return new Response('error', { status: 500 });
    return new Response(JSON.stringify(Object.fromEntries(f.signers.map((s) => [s.kid, s.pem]))), {
      status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${maxAge}, must-revalidate` },
    });
  };
  f.calls = [];
  f.signers = signers;
  f.fail = fail;
  return f;
}

/* ---------------- Yêu cầu HTTP ---------------- */
export const BASE_URL = 'https://mathkids-ai-api.example.workers.dev';

export function apiRequest(body, { token, origin = 'http://localhost:5173', method = 'POST', contentType = 'application/json', path = '/v1/ai', headers = {} } = {}) {
  const h = { ...headers };
  if (origin) h.Origin = origin;
  if (contentType) h['Content-Type'] = contentType;
  if (token) h.Authorization = `Bearer ${token}`;
  const noBody = method === 'GET' || method === 'HEAD' || method === 'OPTIONS';
  return new Request(`${BASE_URL}${path}`, { method, headers: h, body: noBody ? undefined : typeof body === 'string' ? body : JSON.stringify(body) });
}

export const tutorBody = (message = 'Vì sao 7 + 5 = 12?') => ({ v: 1, mode: 'tutor', message });
