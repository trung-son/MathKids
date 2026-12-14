/**
 * MATHKIDS – API TRỢ LÝ AI (Cloudflare Workers, gói Free) – v1.
 *
 *   POST /v1/ai   (và POST / để tương thích địa chỉ cũ)   – hỏi Trợ lý AI
 *   GET  /v1/health                                       – kiểm tra Worker đã gắn đủ binding chưa (không lộ dữ liệu)
 *
 * Thứ tự kiểm tra mỗi yêu cầu (dừng ngay ở bước đầu tiên không đạt):
 *   Origin (CORS) → phương thức → Content-Type → kích thước (≤ 16 KB) → Firebase ID Token → schema / độ dài câu hỏi
 *   → binding DB + AI → giới hạn D1 (học sinh: 20 lượt/ngày, cách nhau ≥ 3 giây, một lượt một lúc; hệ thống: ngân sách
 *   Neurons/ngày) → gọi mô hình (có hạn giờ) → ghi số Neurons đã dùng → trả lời.
 * Không ghi log token, email, UID hay nội dung câu hỏi / câu trả lời. Không gửi token cho mô hình.
 * Không có D1 → từ chối (không bao giờ gọi mô hình khi không đếm được lượt).
 *
 * Binding / biến môi trường: xem worker/README.md.
 */
import { allowedOrigins, corsHeaders, json, HttpError, errorResponse, readBodyLimited } from './http.js';
import { verifyFirebaseToken, AuthError } from './auth.js';
import { readLimits, createLimiter, hashUser, dayKey, nextResetAt } from './limits.js';
import { validateRequest } from './validate.js';
import { buildConversation, conversationChars, cleanReply, parseExerciseItems, MAX_OUTPUT_TOKENS, TEMPERATURE } from './prompts.js';
import {
  resolveModel, buildModelInput, runModel, extractText, extractUsage, finishedByLength, classifyAiError,
  estimateTokens, neuronCost,
} from './ai.js';

export const VERSION = '1.0.0';
const MAX_BODY_BYTES = 16 * 1024;
const DEFAULT_PROJECT_ID = 'mathkids-190ad';
const DEFAULT_SALT = 'mathkids-ai-usage-v1';
const API_PATHS = new Set(['/', '/v1/ai']);

const AUTH_ERRORS = {
  expired: [401, 'token_expired'],
  malformed: [401, 'invalid_token'],
  invalid: [401, 'invalid_token'],
  unverified: [403, 'email_unverified'],
  unavailable: [503, 'auth_unavailable'],
};

function authHttpError(e) {
  const [status, code] = (e instanceof AuthError && AUTH_ERRORS[e.code]) || [503, 'auth_unavailable'];
  return new HttpError(status, code, status === 503 ? { retryAfter: 30 } : {});
}

function aiHttpError(failure, now) {
  switch (failure.code) {
    case 'ai_quota_exhausted':
      return new HttpError(429, 'ai_quota_exhausted', { retryAfter: Math.ceil((nextResetAt(now) - now) / 1000) });
    case 'ai_busy':
      return new HttpError(503, 'ai_busy', { retryAfter: 30 });
    case 'ai_timeout':
      return new HttpError(504, 'ai_timeout');
    case 'ai_unavailable':
      return new HttpError(503, 'ai_unavailable');
    default:
      return new HttpError(502, 'ai_error');
  }
}

function timeoutMs(env) {
  const n = Number(env.AI_TIMEOUT_MS);
  return Number.isFinite(n) && n >= 1 && n <= 60000 ? n : 25000;
}

/**
 * Tạo bộ xử lý yêu cầu. `deps` chỉ dùng khi kiểm thử: now (đồng hồ), fetch (tải khoá Google), log.
 */
export function createHandler(deps = {}) {
  const clock = deps.now || (() => Date.now());
  const fetchImpl = deps.fetch || ((...args) => globalThis.fetch(...args));
  const log = deps.log || ((entry) => console.log(JSON.stringify(entry)));
  let lastPurgeDay = '';

  const maybePurge = (limiter, now, ctx) => {
    const day = dayKey(now);
    if (lastPurgeDay === day) return;
    lastPurgeDay = day;
    const p = limiter.purge(now).catch(() => {});
    if (typeof ctx?.waitUntil === 'function') ctx.waitUntil(p);
  };

  return async function handle(request, env = {}, ctx = {}) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const origin = request.headers.get('Origin');
    const allowed = origin != null && allowedOrigins(env).includes(origin);
    const cors = allowed ? corsHeaders(origin) : {};

    if (path === '/v1/health' && (request.method === 'GET' || request.method === 'HEAD')) {
      return json({ ok: true, service: 'mathkids-ai', version: VERSION, model: resolveModel(env).key, bindings: { ai: !!env.AI, db: !!env.DB } }, 200, cors);
    }
    if (request.method === 'OPTIONS') {
      if (!allowed) return new Response(null, { status: 403, headers: { Vary: 'Origin' } });
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    try {
      if (!API_PATHS.has(path)) throw new HttpError(404, 'not_found');
      if (request.method !== 'POST') return errorResponse(new HttpError(405, 'method_not_allowed'), { ...cors, Allow: 'POST, OPTIONS' });
      if (!allowed) throw new HttpError(403, 'forbidden_origin');
      const ctype = (request.headers.get('Content-Type') || '').toLowerCase();
      if (!/^application\/json\s*(;|$)/.test(ctype)) throw new HttpError(415, 'unsupported_media_type');
      const raw = await readBodyLimited(request, MAX_BODY_BYTES);

      // 1. Đăng nhập (Firebase ID Token) – token chỉ dùng ở đây, không lưu, không ghi log, không gửi cho mô hình
      const bearer = /^Bearer\s+([A-Za-z0-9._-]+)$/.exec((request.headers.get('Authorization') || '').trim());
      if (!bearer) throw new HttpError(401, 'unauthenticated');
      let uid;
      try {
        ({ uid } = await verifyFirebaseToken(bearer[1], {
          projectId: (env.FIREBASE_PROJECT_ID || DEFAULT_PROJECT_ID).trim(),
          now: clock(),
          fetchImpl,
          requireVerifiedEmail: env.AI_REQUIRE_VERIFIED_EMAIL === '1',
        }));
      } catch (e) {
        throw authHttpError(e);
      }

      // 2. Nội dung yêu cầu
      const limits = readLimits(env);
      let body;
      try { body = JSON.parse(raw); } catch { throw new HttpError(400, 'bad_json'); }
      const req = validateRequest(body, { maxQuestionChars: limits.maxQuestionChars });

      // 3. Binding: thiếu sổ đếm (D1) → không gọi mô hình
      if (!env.DB || typeof env.DB.prepare !== 'function') throw new HttpError(503, 'limits_unavailable');
      if (!env.AI || typeof env.AI.run !== 'function') throw new HttpError(503, 'ai_unavailable');

      const model = resolveModel(env);
      const convo = buildConversation(req);
      const maxTokens = MAX_OUTPUT_TOKENS[req.mode];
      const estimate = neuronCost(model, estimateTokens(conversationChars(convo)), maxTokens);

      // 4. Giữ chỗ lượt dùng
      const limiter = createLimiter(env.DB, limits);
      const now = clock();
      const userHash = await hashUser(uid, env.USAGE_SALT || DEFAULT_SALT);
      let reservation;
      try {
        reservation = await limiter.reserve({ userHash, now, estimate });
      } catch {
        throw new HttpError(503, 'limits_unavailable');
      }
      if (!reservation.ok) throw new HttpError(429, reservation.code, { retryAfter: reservation.retryAfter });
      maybePurge(limiter, now, ctx);

      // 5. Gọi mô hình
      const started = clock();
      let result;
      let failure = null;
      try {
        result = await runModel(env.AI, model, buildModelInput(model, convo, { maxTokens, temperature: TEMPERATURE[req.mode] }), timeoutMs(env));
      } catch (e) {
        failure = classifyAiError(e);
      }

      let reply = '';
      let data;
      let usage = null;
      if (!failure) {
        const text = extractText(result);
        usage = extractUsage(result);
        if (req.mode === 'exercise') {
          data = { items: parseExerciseItems(text, new Set(req.context.items.map((it) => it.id))) };
        } else {
          reply = cleanReply(text).text;
          if (reply && finishedByLength(result) && !reply.endsWith('…')) reply = `${reply}…`;
          if (!reply) failure = { code: 'ai_error', consumed: true };
        }
      }
      const charged = !(failure && !failure.consumed);
      const neurons = !charged ? 0 : usage ? neuronCost(model, usage.inTok, usage.outTok) : estimate;
      const estimated = charged && !usage;

      // 6. Ghi sổ (lỗi ghi sổ không làm hỏng câu trả lời; phần giữ chỗ vẫn được tính → không vượt ngân sách)
      try {
        await limiter.settle(reservation.ticket, {
          neurons, estimated, failed: !!failure, refundUser: !!failure, exhausted: !!failure?.exhausted,
        });
      } catch { /* bỏ qua */ }
      log({ evt: 'ai', mode: req.mode, model: model.key, ok: !failure, code: failure?.code, ms: clock() - started, neurons, estimated });
      if (failure) throw aiHttpError(failure, now);

      return json({
        ok: true,
        reply,
        ...(data ? { data } : {}),
        quota: {
          userRemaining: Math.max(0, limits.userDaily - reservation.userUsed),
          userLimit: limits.userDaily,
          resetAt: new Date(reservation.resetAt).toISOString(),
        },
        usage: { neurons, estimated },
        model: model.key,
      }, 200, cors);
    } catch (e) {
      if (!(e instanceof HttpError)) log({ evt: 'internal', name: e?.name || 'Error' });
      return errorResponse(e, cors);
    }
  };
}

const handler = createHandler();

export default {
  fetch: (request, env, ctx) => handler(request, env, ctx),
};
