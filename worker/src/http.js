import { msg } from './messages.js';

/**
 * Nguồn (Origin) mặc định được phép gọi API từ trình duyệt. Đổi bằng biến ALLOWED_ORIGINS (cách nhau bởi dấu phẩy).
 * CORS chỉ quyết định trình duyệt có cho trang web đọc phản hồi hay không – KHÔNG phải xác thực.
 * Mọi yêu cầu vẫn phải có Firebase ID Token hợp lệ.
 */
export const DEFAULT_ORIGINS = Object.freeze(['https://trung-son.github.io', 'http://localhost:5173', 'http://localhost:4173']);

export function allowedOrigins(env) {
  const raw = typeof env?.ALLOWED_ORIGINS === 'string' ? env.ALLOWED_ORIGINS : '';
  const list = raw.split(',').map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean);
  return list.length ? list : DEFAULT_ORIGINS;
}

export function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Expose-Headers': 'Retry-After',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

const SECURITY_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};

export function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...SECURITY_HEADERS, ...headers },
  });
}

/** Lỗi có mã trạng thái HTTP + mã lỗi ổn định (website dựa vào `code` để hiện thông báo). */
export class HttpError extends Error {
  constructor(status, code, { retryAfter, message } = {}) {
    super(message || msg(code));
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

export function errorResponse(err, cors = {}) {
  const e = err instanceof HttpError ? err : new HttpError(500, 'internal');
  const headers = { ...cors };
  const body = { ok: false, error: { code: e.code, message: e.message } };
  if (Number.isFinite(e.retryAfter) && e.retryAfter > 0) {
    const s = Math.ceil(e.retryAfter);
    headers['Retry-After'] = String(s);
    body.retryAfter = s;
  }
  return json(body, e.status, headers);
}

/** Đọc thân yêu cầu, dừng ngay khi vượt maxBytes (không đọc hết một thân yêu cầu khổng lồ). */
export async function readBodyLimited(request, maxBytes) {
  const declared = request.headers.get('Content-Length');
  if (declared != null && declared !== '' && !(Number(declared) <= maxBytes)) throw new HttpError(413, 'too_large');
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      try { await reader.cancel(); } catch { /* bỏ qua */ }
      throw new HttpError(413, 'too_large');
    }
    chunks.push(value);
  }
  const buf = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) { buf.set(c, off); off += c.byteLength; }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buf);
  } catch {
    throw new HttpError(400, 'bad_json');
  }
}
