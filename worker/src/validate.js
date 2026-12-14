import { HttpError } from './http.js';

/**
 * KIỂM TRA NỘI DUNG YÊU CẦU (schema chặt): chỉ nhận đúng các trường đã biết, đúng kiểu, đúng độ dài.
 * Thân yêu cầu:
 *   { v?: 1, mode, message?, history?: [{ role: 'user'|'assistant', text }], context?: { …tuỳ mode } }
 * Chuỗi được chuẩn hoá (NFC, bỏ kí tự điều khiển / kí tự ẩn / kí tự đảo chiều) trước khi đo độ dài.
 */
export const MODES = Object.freeze(['tutor', 'solve', 'explain', 'exercise', 'analysis', 'lesson', 'textbook']);
export const LEVELS = Object.freeze(['co-ban', 'trung-binh', 'nang-cao']);
export const SOURCES = Object.freeze(['lesson', 'practice', 'test']);

const TOP_KEYS = new Set(['v', 'mode', 'message', 'history', 'context']);
const MESSAGE_RULE = {
  tutor: 'required', solve: 'required', lesson: 'required', textbook: 'required',
  explain: 'optional', analysis: 'optional', exercise: 'forbidden',
};
const CONTEXT_SPECS = {
  tutor: { lessonTitle: { max: 160 } },
  solve: { reveal: { bool: true } },
  explain: {
    question: { max: 800, required: true },
    studentAnswer: { max: 200 },
    correctAnswer: { max: 200, required: true },
    hint: { max: 500 },
    lessonTitle: { max: 160 },
    source: { oneOf: SOURCES },
  },
  exercise: { topic: { max: 80, required: true }, level: { oneOf: LEVELS, required: true }, items: { items: true, required: true } },
  analysis: { facts: { max: 3000, required: true } },
  lesson: { title: { max: 160, required: true }, topic: { max: 160 }, text: { max: 4000, required: true } },
  textbook: {
    title: { max: 160, required: true }, topic: { max: 160 }, book: { max: 40 }, pages: { max: 60, required: true },
    focus: { max: 1200 }, text: { max: 2500 },
  },
};
export const HISTORY_MAX_ITEMS = 12;
export const HISTORY_KEEP = 6;
export const HISTORY_TEXT_MAX = 2000;
export const HISTORY_TEXT_KEEP = 700;

const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const bad = () => new HttpError(400, 'bad_request');
export const charCount = (s) => [...s].length;

// Kí tự điều khiển (trừ xuống dòng), kí tự rộng 0, kí tự đảo chiều văn bản, BOM
// eslint-disable-next-line no-control-regex
const INVISIBLE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g;

export function normalizeText(s) {
  return String(s).normalize('NFC').replace(/\r\n?/g, '\n').replace(INVISIBLE, '').replace(/\t/g, ' ').trim();
}

function clampChars(s, max) {
  const cps = [...s];
  return cps.length <= max ? s : `${cps.slice(0, max).join('')}…`;
}

function validateItems(v) {
  if (!Array.isArray(v) || v.length < 1 || v.length > 3) throw bad();
  const ids = new Set();
  return v.map((it) => {
    if (!isObj(it) || Object.keys(it).some((k) => k !== 'id' && k !== 'text')) throw bad();
    if (typeof it.id !== 'string' || !/^[a-z0-9-]{1,24}$/.test(it.id) || ids.has(it.id)) throw bad();
    if (typeof it.text !== 'string') throw bad();
    const text = normalizeText(it.text);
    if (!text || charCount(text) > 400) throw bad();
    ids.add(it.id);
    return { id: it.id, text };
  });
}

/**
 * @returns {{ mode: string, message: string, history: {role: string, text: string}[], context: object }}
 * @throws {HttpError} 400 bad_request | too_long | empty
 */
export function validateRequest(body, { maxQuestionChars = 500 } = {}) {
  if (!isObj(body)) throw bad();
  for (const k of Object.keys(body)) if (!TOP_KEYS.has(k)) throw bad();
  if (body.v !== undefined && body.v !== 1) throw bad();
  const { mode } = body;
  if (typeof mode !== 'string' || !MODES.includes(mode)) throw bad();

  // Câu hỏi của em
  const rule = MESSAGE_RULE[mode];
  let message = '';
  if (body.message !== undefined && body.message !== null) {
    if (typeof body.message !== 'string' || rule === 'forbidden') throw bad();
    message = normalizeText(body.message);
  }
  if (charCount(message) > maxQuestionChars) throw new HttpError(400, 'too_long');
  if (rule === 'required' && !message) throw new HttpError(400, 'empty');

  // Các lượt trước (chỉ giữ 6 lượt gần nhất, mỗi lượt tối đa 700 kí tự)
  const history = [];
  if (body.history !== undefined) {
    if (!Array.isArray(body.history) || body.history.length > HISTORY_MAX_ITEMS) throw bad();
    for (const h of body.history) {
      if (!isObj(h) || Object.keys(h).some((k) => k !== 'role' && k !== 'text')) throw bad();
      if (h.role !== 'user' && h.role !== 'assistant') throw bad();
      if (typeof h.text !== 'string' || h.text.length > HISTORY_TEXT_MAX) throw bad();
      const t = normalizeText(h.text);
      if (t) history.push({ role: h.role, text: clampChars(t, HISTORY_TEXT_KEEP) });
    }
  }

  // Dữ liệu kèm theo của từng chế độ
  const spec = CONTEXT_SPECS[mode];
  const ctxIn = body.context === undefined || body.context === null ? {} : body.context;
  if (!isObj(ctxIn)) throw bad();
  for (const k of Object.keys(ctxIn)) if (!Object.hasOwn(spec, k)) throw bad();
  const context = {};
  for (const [k, r] of Object.entries(spec)) {
    const v = ctxIn[k];
    if (v === undefined || v === null || v === '') {
      if (r.required) throw bad();
      continue;
    }
    if (r.bool) {
      if (typeof v !== 'boolean') throw bad();
      context[k] = v;
    } else if (r.oneOf) {
      if (!r.oneOf.includes(v)) throw bad();
      context[k] = v;
    } else if (r.items) {
      context[k] = validateItems(v);
    } else {
      if (typeof v !== 'string') throw bad();
      const s = normalizeText(v);
      if (charCount(s) > r.max || (r.required && !s)) throw bad();
      if (s) context[k] = s;
    }
  }
  return { mode, message, history: history.slice(-HISTORY_KEEP), context };
}
