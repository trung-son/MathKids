import { renderPrompt } from './prompts.js';

/**
 * MÔ HÌNH WORKERS AI ĐƯỢC PHÉP DÙNG (danh sách cho phép – chỉ mô hình có trong gói miễn phí).
 * Giá theo trang Pricing chính thức của Cloudflare (đọc ngày 13/12/2026): Neurons cho 1 triệu token vào / ra.
 * Đặt biến AI_MODEL để đổi mô hình; giá trị không có trong danh sách → dùng mô hình mặc định (không bao giờ tự chuyển
 * sang mô hình trả phí hay dịch vụ khác).
 *
 *  – gemma-4-26b-a4b-it: rẻ nhất; theo schema chính thức nhận `messages`, `max_completion_tokens`, và
 *    `chat_template_kwargs.enable_thinking` (mặc định true) → tắt suy luận để không tốn Neurons cho phần "suy nghĩ".
 *  – gemma-sea-lion-v4-27b-it: tối ưu cho ngôn ngữ Đông Nam Á; schema chính thức chỉ có `prompt` (không có `messages`).
 *  – llama-3.1-8b-instruct-fp8, llama-4-scout-17b-16e-instruct: định dạng `messages` + `max_tokens` quen thuộc.
 */
export const MODELS = Object.freeze({
  '@cf/google/gemma-4-26b-a4b-it': {
    key: 'gemma-4-26b-a4b', inNeurons: 9091, outNeurons: 27273, input: 'messages', maxField: 'max_completion_tokens',
    extra: { chat_template_kwargs: { enable_thinking: false } },
  },
  '@cf/aisingapore/gemma-sea-lion-v4-27b-it': {
    key: 'sea-lion-v4-27b', inNeurons: 31876, outNeurons: 50488, input: 'prompt', maxField: 'max_tokens',
  },
  '@cf/meta/llama-3.1-8b-instruct-fp8': {
    key: 'llama-3.1-8b-fp8', inNeurons: 13778, outNeurons: 26128, input: 'messages', maxField: 'max_tokens',
  },
  '@cf/meta/llama-4-scout-17b-16e-instruct': {
    key: 'llama-4-scout-17b', inNeurons: 24545, outNeurons: 77273, input: 'messages', maxField: 'max_tokens',
  },
});
export const DEFAULT_MODEL_ID = '@cf/google/gemma-4-26b-a4b-it';

export function resolveModel(env = {}) {
  const id = typeof env.AI_MODEL === 'string' && Object.hasOwn(MODELS, env.AI_MODEL.trim()) ? env.AI_MODEL.trim() : DEFAULT_MODEL_ID;
  return { id, ...MODELS[id] };
}

/** Ước lượng số token vào (luôn dư): tiếng Việt ~3–4 kí tự / token → lấy 2 kí tự / token, cộng phần khuôn mẫu chat. */
export const estimateTokens = (chars) => Math.ceil(chars / 2) + 32;

export const neuronCost = (model, inTok, outTok) =>
  Math.round(((inTok * model.inNeurons + outTok * model.outNeurons) / 1e6) * 100) / 100;

export function buildModelInput(model, convo, { maxTokens, temperature }) {
  const base = { [model.maxField]: maxTokens, temperature, ...(model.extra || {}) };
  if (model.input === 'prompt') return { prompt: renderPrompt(convo), ...base };
  return {
    messages: [{ role: 'system', content: convo.system }, ...convo.turns.map((t) => ({ role: t.role, content: t.content }))],
    ...base,
  };
}

export class AiTimeoutError extends Error {
  constructor() {
    super('ai timeout');
    this.name = 'AiTimeoutError';
  }
}

/** Gọi mô hình, quá `timeoutMs` thì thôi chờ (binding không có tham số huỷ được ghi trong tài liệu). */
export async function runModel(ai, model, input, timeoutMs) {
  let timer;
  const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new AiTimeoutError()), timeoutMs); });
  try {
    return await Promise.race([ai.run(model.id, input), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

/** Lấy văn bản trả lời: `response` (định dạng cũ) hoặc `choices[0].message.content` (định dạng OpenAI). */
export function extractText(result) {
  if (typeof result === 'string') return result;
  if (!result || typeof result !== 'object') return '';
  if (typeof result.response === 'string') return result.response;
  const choice = Array.isArray(result.choices) ? result.choices[0] : null;
  if (choice) {
    const content = choice.message?.content ?? choice.text;
    if (typeof content === 'string') return content;
    if (Array.isArray(content)) return content.map((p) => (typeof p?.text === 'string' ? p.text : '')).join('');
  }
  if (Array.isArray(result.output)) {
    return result.output.flatMap((o) => (Array.isArray(o?.content) ? o.content : []))
      .map((p) => (typeof p?.text === 'string' ? p.text : '')).join('');
  }
  if (result.result && typeof result.result === 'object') return extractText(result.result);
  return '';
}

export const finishedByLength = (result) => result?.choices?.[0]?.finish_reason === 'length';

/** Số token vào / ra từ `usage` (prompt_tokens / completion_tokens, hoặc input_tokens / output_tokens). null nếu không có. */
export function extractUsage(result) {
  const u = result?.usage ?? result?.result?.usage;
  if (!u || typeof u !== 'object') return null;
  const n = (x) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : 0);
  const inTok = n(u.prompt_tokens ?? u.input_tokens);
  const outTok = n(u.completion_tokens ?? u.output_tokens);
  if (inTok <= 0 && outTok <= 0) return null;
  return { inTok, outTok };
}

/**
 * Phân loại lỗi của Workers AI theo bảng mã lỗi chính thức (trang "Errors", đọc ngày 13/12/2026):
 *   3036 Account limited (hết 10 000 Neurons miễn phí/ngày) · 3040 Out of capacity · 3007 Timeout · 3008 Aborted ·
 *   5007 / 3042 không có mô hình · 5028 mô hình ngừng · 5035 mô hình cần gói trả phí · 5016 chưa đồng ý điều khoản ·
 *   3023 / 3041 / 5018 tài khoản không được phép · 3003 / 3006 / 5004 yêu cầu sai.
 * consumed: lượt gọi có thể đã tốn Neurons hay không (không chắc → coi như CÓ tốn, để tính dư).
 */
export function classifyAiError(err) {
  if (err instanceof AiTimeoutError) return { code: 'ai_timeout', consumed: true };
  const text = String(err?.message || err || '');
  const m = /(?:^|[\s:])([35]\d{3})\s*:/.exec(text) || /^([35]\d{3})\b/.exec(text);
  const code = Number(err?.code) || (m ? Number(m[1]) : 0);
  if (code === 3036 || /daily free allocation/i.test(text)) return { code: 'ai_quota_exhausted', consumed: false, exhausted: true };
  if (code === 3040 || /capacity temporarily exceeded/i.test(text)) return { code: 'ai_busy', consumed: false };
  if (code === 3007 || code === 3008) return { code: 'ai_timeout', consumed: true };
  if ([5007, 3042, 5028, 5035, 5016, 5018, 3041, 3023, 5019, 5005].includes(code)) return { code: 'ai_unavailable', consumed: false };
  if ([3003, 3006, 5004, 3039].includes(code)) return { code: 'ai_error', consumed: false };
  return { code: 'ai_error', consumed: true };
}
