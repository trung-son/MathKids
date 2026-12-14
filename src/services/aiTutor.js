/**
 * GỌI TRỢ LÝ AI (Cloudflare Worker) – có test: scripts/tests/aiTutor.test.mjs
 *
 *  – Địa chỉ Worker: biến môi trường VITE_AI_API_URL (ví dụ https://mathkids-ai-api.<tên>.workers.dev/v1/ai).
 *    Thiếu biến này hoặc thiếu cấu hình Firebase → Trợ lý AI tắt (aiConfigured = false), website chạy như cũ.
 *  – Mỗi lần gửi: lấy Firebase ID token của người đang đăng nhập (Firebase SDK tự làm mới khi sắp hết hạn) và gửi trong
 *    header Authorization. Token KHÔNG được lưu (không localStorage, không biến toàn cục), không ghi log, không nằm trong
 *    nội dung gửi đi. Không có khoá API nào ở website: Worker tự gọi Workers AI bằng binding của Cloudflare.
 *  – 401 → lấy token mới (forceRefresh) và thử lại ĐÚNG MỘT lần; vẫn 401 → báo "đăng nhập lại". Không tự thử lại với
 *    lỗi khác (tránh tốn lượt hỏi của em).
 *  – Hạn giờ 35 giây cho cả lúc chờ lẫn lúc đọc phản hồi; huỷ được bằng AbortSignal.
 *  – Phản hồi được kiểm tra dạng trước khi dùng. Lỗi luôn là AiError với mã trong domain/ai/errors.js.
 */
import { firebaseConfigured, loadAuth } from './firebase/client.js';
import { AI_ERROR_CODES } from '../domain/ai/errors.js';

export const DEFAULT_TIMEOUT_MS = 35_000;
const MAX_REPLY_CHARS = 4000;

/** Chỉ nhận https (hoặc http://localhost khi chạy thử); đường dẫn trống → /v1/ai. Sai → null. */
export function normalizeEndpoint(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return null;
  let u;
  try { u = new URL(s); } catch { return null; }
  const local = u.hostname === 'localhost' || u.hostname === '127.0.0.1';
  if (u.protocol !== 'https:' && !(u.protocol === 'http:' && local)) return null;
  if (u.username || u.password || u.search || u.hash) return null;
  if (u.pathname === '' || u.pathname === '/') u.pathname = '/v1/ai';
  return u.toString().replace(/\/+$/, '');
}

const env = import.meta.env || {};
export const AI_API_URL = normalizeEndpoint(env.VITE_AI_API_URL);
export const aiConfigured = Boolean(AI_API_URL) && firebaseConfigured;

export class AiError extends Error {
  /** @param {string} code  @param {{ status?: number, retryAfter?: number }} [info] */
  constructor(code, { status = 0, retryAfter = 0 } = {}) {
    super(code);
    this.name = 'AiError';
    this.code = code;
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

/**
 * Firebase ID token của người đang đăng nhập.
 * @param {{ forceRefresh?: boolean, expectUid?: string|null, load?: () => Promise<{ auth: any }> }} [opts]
 *   expectUid: uid của phiên đang hiện trên màn hình – khác (vừa đổi tài khoản ở tab khác) → không gửi.
 */
export async function getIdToken({ forceRefresh = false, expectUid = null, load = loadAuth } = {}) {
  let auth;
  try {
    ({ auth } = await load());
  } catch (e) {
    throw new AiError(e?.code === 'not-configured' ? 'not_configured' : 'network');
  }
  if (typeof auth.authStateReady === 'function') await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) throw new AiError('signed_out');
  if (expectUid && user.uid !== expectUid) throw new AiError('session_changed');
  try {
    return await user.getIdToken(forceRefresh);
  } catch (e) {
    throw new AiError(String(e?.code || '') === 'auth/network-request-failed' ? 'network' : 'reauth');
  }
}

function retryAfterOf(res, data) {
  const fromBody = Number(data?.retryAfter);
  const fromHeader = Number(res?.headers?.get?.('Retry-After'));
  const v = Number.isFinite(fromBody) && fromBody > 0 ? fromBody : Number.isFinite(fromHeader) && fromHeader > 0 ? fromHeader : 0;
  return Math.min(Math.ceil(v), 86_400);
}

function sanitizeQuota(q) {
  if (!q || typeof q !== 'object') return null;
  const remaining = Number(q.userRemaining);
  const limit = Number(q.userLimit);
  const resetAt = Date.parse(q.resetAt);
  if (!Number.isInteger(remaining) || !Number.isInteger(limit) || remaining < 0 || limit <= 0) return null;
  return { remaining: Math.min(remaining, limit), limit, resetAt: Number.isFinite(resetAt) ? resetAt : null };
}

const STATUS_FALLBACK = { 400: 'bad_request', 403: 'forbidden', 404: 'not_found', 405: 'server', 413: 'too_large', 415: 'bad_request', 429: 'rate_limited', 503: 'ai_unavailable', 504: 'ai_timeout' };

/** Đọc phản hồi của Worker → { reply, data, quota } hoặc ném AiError. */
export function interpretResponse({ status, data, retryAfter = 0 }, mode) {
  if (status >= 200 && status < 300) {
    if (!data || data.ok !== true || typeof data.reply !== 'string') throw new AiError('bad_response', { status });
    if (mode === 'exercise') {
      if (!Array.isArray(data.data?.items)) throw new AiError('bad_response', { status });
    } else if (!data.reply.trim()) {
      throw new AiError('bad_response', { status });
    }
    const reply = [...data.reply].length > MAX_REPLY_CHARS ? `${[...data.reply].slice(0, MAX_REPLY_CHARS - 1).join('')}…` : data.reply;
    return { reply, data: mode === 'exercise' ? { items: data.data.items } : null, quota: sanitizeQuota(data.quota) };
  }
  const code = typeof data?.error?.code === 'string' && AI_ERROR_CODES.includes(data.error.code) ? data.error.code : null;
  if (status === 401) throw new AiError('reauth', { status });
  throw new AiError(code || STATUS_FALLBACK[status] || 'server', { status, retryAfter });
}

/**
 * @param {{ endpoint?: string|null, getToken?: Function, fetchImpl?: Function, timeoutMs?: number }} [deps]
 */
export function createAiClient({ endpoint = AI_API_URL, getToken = getIdToken, fetchImpl = (...a) => globalThis.fetch(...a), timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  async function token(opts) {
    try {
      return await getToken(opts);
    } catch (e) {
      throw e instanceof AiError ? e : new AiError('reauth');
    }
  }

  async function send(body, idToken, outer) {
    const ctrl = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; ctrl.abort(); }, timeoutMs);
    const onAbort = () => ctrl.abort();
    outer?.addEventListener?.('abort', onAbort, { once: true });
    const fail = () => new AiError(timedOut ? 'timeout' : outer?.aborted ? 'aborted' : 'network');
    try {
      let res;
      try {
        res = await fetchImpl(endpoint, {
          method: 'POST',
          mode: 'cors',
          credentials: 'omit',
          cache: 'no-store',
          referrerPolicy: 'no-referrer',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
          body,
          signal: ctrl.signal,
        });
      } catch {
        throw fail();
      }
      let text;
      try { text = await res.text(); } catch { throw fail(); }
      let data = null;
      try { data = text ? JSON.parse(text) : null; } catch { data = null; }
      return { status: res.status, data, retryAfter: retryAfterOf(res, data) };
    } finally {
      clearTimeout(timer);
      outer?.removeEventListener?.('abort', onAbort);
    }
  }

  return {
    /**
     * @param {{ mode: string, message?: string, history?: object[], context?: object }} payload
     * @param {{ signal?: AbortSignal, expectUid?: string|null }} [opts]
     * @returns {Promise<{ reply: string, data: object|null, quota: object|null }>}
     */
    async ask(payload, { signal, expectUid = null } = {}) {
      if (!endpoint) throw new AiError('not_configured');
      if (signal?.aborted) throw new AiError('aborted');
      const body = JSON.stringify({ v: 1, ...payload });
      let res = await send(body, await token({ expectUid }), signal);
      if (res.status === 401) {
        if (signal?.aborted) throw new AiError('aborted');
        res = await send(body, await token({ forceRefresh: true, expectUid }), signal);
      }
      if (signal?.aborted) throw new AiError('aborted');
      return interpretResponse(res, payload?.mode);
    },
  };
}

let defaultClient = null;
/** Gửi một yêu cầu bằng cấu hình thật của website. */
export function askAi(payload, opts) {
  if (!aiConfigured) return Promise.reject(new AiError('not_configured'));
  if (!defaultClient) defaultClient = createAiClient();
  return defaultClient.ask(payload, opts);
}
