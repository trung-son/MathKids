/**
 * BÀI TẬP "TRỢ LÝ AI" – CODE TẠO ĐỀ VÀ ĐÁP ÁN, AI CHỈ VIẾT LỜI DẪN (hàm thuần – có test).
 *
 *  1. Đề + đáp án do bộ sinh câu hỏi sẵn có của MathKids tạo (data/sample/skills.js – cùng bộ sinh của trang Luyện tập),
 *     theo chủ đề và mức độ. Mỗi câu được code KIỂM TRA LẠI (phép tính, phương án, đáp án) trước khi đưa ra.
 *  2. Tuỳ chọn: nhờ AI viết MỘT câu dẫn chuyện ngắn cho tối đa 3 đề có lời văn (cho sinh động).
 *     Đề gốc (số, phép tính, câu hỏi, đáp án) KHÔNG bị thay: lời dẫn được hiện riêng phía trên đề, có nhãn AI.
 *     Lời dẫn chỉ được dùng khi qua kiểm tra: không chữ số / từ chỉ số lượng / từ chỉ phép tính, không có câu hỏi,
 *     không link hay kí hiệu lạ, tối đa 2 câu, tên riêng phải có trong đề. Không đạt → bỏ, đề vẫn dùng bình thường.
 *  3. Bài tập AI chỉ để luyện thêm: KHÔNG ghi vào tiến độ, không tính điểm, không đổi bài kiểm tra.
 */
import { SKILLS } from '../../data/sample/skills.js';
import { BLANK } from '../../data/sample/exerciseTypes.js';
import { checkAnswer } from '../../services/exerciseGenerator.js';
import { createRng, pick } from '../../utils/random.js';

export const AI_LEVELS = Object.freeze([
  { id: 'co-ban', label: 'Cơ bản' },
  { id: 'trung-binh', label: 'Trung bình' },
  { id: 'nang-cao', label: 'Nâng cao' },
]);

export const AI_EXERCISE_TYPES = Object.freeze([
  { id: 'mcq', label: 'Trắc nghiệm' },
  { id: 'fill', label: 'Điền số' },
  { id: 'word', label: 'Có lời văn' },
]);

export const AI_TOPICS = Object.freeze([
  { id: 'cong', label: 'Phép cộng', icon: '➕', levels: { 'co-ban': ['cong-qua-10'], 'trung-binh': ['cong-co-nho-100', 'cong-tru-khong-nho-100'], 'nang-cao': ['cong-1000-khong-nho', 'cong-1000-co-nho'] } },
  { id: 'tru', label: 'Phép trừ', icon: '➖', levels: { 'co-ban': ['tru-qua-10'], 'trung-binh': ['tru-co-nho-100'], 'nang-cao': ['tru-1000-khong-nho', 'tru-1000-co-nho'] } },
  { id: 'nhan', label: 'Phép nhân', icon: '✖️', levels: { 'co-ban': ['nhan-2'], 'trung-binh': ['nhan-5'], 'nang-cao': ['nhan', 'thua-so-tich'] } },
  { id: 'chia', label: 'Phép chia', icon: '➗', levels: { 'co-ban': ['chia-2'], 'trung-binh': ['chia-5'], 'nang-cao': ['chia', 'so-bi-chia'] } },
  { id: 'so', label: 'Số và so sánh số', icon: '🔢', levels: { 'co-ban': ['so-den-100', 'lien-truoc-sau'], 'trung-binh': ['so-ba-chu-so', 'don-vi-chuc-tram'], 'nang-cao': ['so-sanh-1000', 'tron-tram-chuc'] } },
  { id: 'do-luong', label: 'Đo lường (kg, lít, độ dài)', icon: '📏', levels: { 'co-ban': ['ki-lo-gam', 'lit'], 'trung-binh': ['do-dai'], 'nang-cao': ['do-dai', 'ki-lo-gam', 'lit'] } },
  { id: 'thoi-gian', label: 'Xem giờ, ngày tháng', icon: '⏰', levels: { 'co-ban': ['gio-phut'], 'trung-binh': ['gio-phut', 'ngay-thang'], 'nang-cao': ['ngay-thang'] } },
  { id: 'tien', label: 'Tiền Việt Nam', icon: '💵', levels: { 'co-ban': ['tien-viet-nam'], 'trung-binh': ['tien-viet-nam'], 'nang-cao': ['tien-viet-nam'] } },
  { id: 'hinh', label: 'Hình học', icon: '🔷', levels: { 'co-ban': ['hinh-phang'], 'trung-binh': ['gap-khuc', 'hinh-phang'], 'nang-cao': ['hinh-khoi', 'gap-khuc'] } },
  { id: 'loi-van', label: 'Toán có lời văn', icon: '📖', levels: { 'co-ban': ['them-bot'], 'trung-binh': ['nhieu-hon-it-hon', 'hon-kem'], 'nang-cao': ['cong-co-nho-100', 'tru-co-nho-100', 'nhan', 'chia'] } },
  { id: 'thong-ke', label: 'Kiểm đếm, có thể – chắc chắn', icon: '📊', levels: { 'co-ban': ['kiem-dem'], 'trung-binh': ['kiem-dem', 'chac-chan-co-the'], 'nang-cao': ['chac-chan-co-the'] } },
]);

const TOPIC_MAP = new Map(AI_TOPICS.map((t) => [t.id, t]));
const TYPE_IDS = AI_EXERCISE_TYPES.map((t) => t.id);
export const getAiTopic = (id) => TOPIC_MAP.get(id) || null;

/** Dạng bài có thể tạo cho một chủ đề + mức độ (trong 3 dạng: trắc nghiệm, điền số, có lời văn). */
export function typesFor(topicId, level) {
  const skills = TOPIC_MAP.get(topicId)?.levels[level] || [];
  return TYPE_IDS.filter((t) => skills.some((s) => SKILLS[s]?.types.includes(t)));
}

const num = (s) => Number(String(s).replace(/[\s ]/g, ''));
const isNumTok = (s) => typeof s === 'string' && /^\d[\d\s ]*$/.test(s.trim());
const OPS = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, ':': (a, b) => a / b };

/** Code tự kiểm tra lại một câu (phép tính, phương án, đáp án). */
export function verifyQuestion(q) {
  if (!q || !TYPE_IDS.includes(q.type) || typeof q.prompt !== 'string' || !q.prompt.trim()) return false;
  if (typeof q.answer !== 'string' || !q.answer.trim()) return false;
  if (q.type === 'mcq') {
    if (!Array.isArray(q.options) || q.options.length < 2) return false;
    if (q.options.filter((o) => o === q.answer).length !== 1) return false;
    if (new Set(q.options).size !== q.options.length) return false;
  }
  if (q.type === 'fill') {
    const t = q.tokens;
    if (!Array.isArray(t) || t.filter((x) => x === BLANK).length !== 1) return false;
    if (t.length === 5 && t[3] === '=' && OPS[t[1]]) {
      const [A, op, B, , C] = t;
      if (C === BLANK && isNumTok(A) && isNumTok(B) && OPS[op](num(A), num(B)) !== num(q.answer)) return false;
      if (B === BLANK && isNumTok(A) && isNumTok(C) && OPS[op](num(A), num(q.answer)) !== num(C)) return false;
    }
  }
  if (q.type === 'word' && !/^\d+$/.test(q.answer)) return false;
  return checkAnswer(q, q.answer) === true;
}

/**
 * Tạo một bộ bài tập.
 * @param {{ topicId: string, level: string, types?: string[], count?: number, seed?: number|string }} opts
 */
export function generateAiExercises({ topicId, level, types = TYPE_IDS, count = 5, seed = Date.now() }) {
  const topic = TOPIC_MAP.get(topicId);
  const skills = topic?.levels[level] || [];
  const wanted = types.filter((t) => TYPE_IDS.includes(t));
  const pool = skills.flatMap((s) => (SKILLS[s]?.types || []).filter((t) => wanted.includes(t)).map((t) => [s, t]));
  if (!pool.length) return [];
  const rng = createRng(seed);
  const out = [];
  const seen = new Set();
  for (let attempts = 0; out.length < count && attempts < count * 40; attempts++) {
    const [skillId, type] = pick(rng, pool);
    const q = SKILLS[skillId].make(rng, type);
    if (!q || q.type !== type || !verifyQuestion(q)) continue;
    const sig = JSON.stringify([q.type, q.prompt, q.tokens, q.options]);
    if (seen.has(sig)) continue;
    seen.add(sig);
    out.push({ ...q, id: `ai-${out.length + 1}`, skillId, aiTopic: topicId, level, isAiExercise: true });
  }
  return out;
}

/* ---------------- Lời dẫn do AI viết – kiểm tra trước khi dùng ---------------- */

/** Tối đa 3 đề có lời văn gửi cho AI viết lời dẫn (chỉ gửi lời đề, không gửi đáp án). */
export function introCandidates(questions, max = 3) {
  return questions.filter((q) => q.type === 'word').slice(0, max).map((q) => ({ id: q.id, text: q.prompt }));
}

/** Từ chỉ số lượng ("một" được phép vì thường dùng như mạo từ: "Một buổi sáng…"). */
const NUMBER_WORDS = ['hai', 'ba', 'bốn', 'tư', 'năm', 'lăm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'mươi', 'trăm', 'nghìn', 'ngàn', 'chục', 'triệu', 'nửa', 'rưỡi', 'tá'];
/** Từ gợi phép tính – lời dẫn không được gợi ý (hoặc gợi ý sai) cách làm. */
const MATH_WORDS = ['cộng', 'trừ', 'nhân', 'chia', 'thêm', 'bớt', 'còn lại', 'tất cả', 'hơn', 'kém', 'gấp', 'mỗi', 'đáp số', 'kết quả', 'phép tính'];
const LETTER = '[\\p{L}\\p{M}]';
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordRe = (w) => new RegExp(`(?<!${LETTER})${escapeRe(w)}(?!${LETTER})`, 'u');
const BANNED = [...NUMBER_WORDS, ...MATH_WORDS].map((w) => wordRe(w));
const EDGE = /^[\s"'“”‘’(),.!…]+|[\s"'“”‘’(),.!…]+$/gu;

/** @returns {{ ok: true, text: string } | { ok: false, reason: string }} */
export function validateIntro(original, intro) {
  if (!original || original.type !== 'word' || typeof original.prompt !== 'string') return { ok: false, reason: 'not-word' };
  let text = String(intro ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
  const len = [...text].length;
  if (len < 10 || len > 160) return { ok: false, reason: 'length' };
  // Chỉ chữ cái, khoảng trắng và dấu câu thường: không chữ số, kí hiệu phép tính, dấu hỏi, link, thẻ HTML, emoji.
  if (!/^[\p{L}\p{M} ,.!…'"“”‘’()]+$/u.test(text)) return { ok: false, reason: 'chars' };
  if (text.split(/[.!…]+/u).filter((s) => s.trim()).length > 2) return { ok: false, reason: 'sentences' };
  const low = text.toLocaleLowerCase('vi');
  if (BANNED.some((re) => re.test(low))) return { ok: false, reason: 'math-words' };
  // Tên riêng (viết hoa giữa câu) phải có sẵn trong đề – không thêm nhân vật mới.
  const tokens = text.split(' ');
  for (let i = 1; i < tokens.length; i++) {
    if (/[.!…]["'”’)]*$/u.test(tokens[i - 1])) continue; // đầu câu mới
    const word = tokens[i].replace(EDGE, '');
    if (/^\p{Lu}/u.test(word) && !wordRe(word).test(original.prompt.normalize('NFC'))) return { ok: false, reason: 'new-name' };
  }
  if (!/[.!…]["'”’)]*$/u.test(text)) text += '.';
  return { ok: true, text };
}

/**
 * Gắn lời dẫn đã qua kiểm tra vào câu hỏi (trường aiIntro) – lời đề, đáp án, đơn vị KHÔNG đổi.
 * @returns {{ questions: object[], applied: number, rejected: number }}
 */
export function applyIntros(questions, items) {
  const byId = new Map();
  for (const it of items || []) if (it && typeof it.id === 'string' && !byId.has(it.id)) byId.set(it.id, it.intro);
  let applied = 0;
  let rejected = 0;
  const out = questions.map((q) => {
    if (!byId.has(q.id)) return q;
    const res = validateIntro(q, byId.get(q.id));
    if (!res.ok) { rejected += 1; return q; }
    applied += 1;
    return { ...q, aiIntro: res.text };
  });
  return { questions: out, applied, rejected };
}
