/**
 * DỮ LIỆU GỬI CHO TRỢ LÝ AI (hàm thuần – có test).
 *  – Đáp án đúng LUÔN lấy từ dữ liệu MathKids (answerText) – AI không bao giờ quyết định đáp án, điểm hay tiến độ.
 *  – Nội dung bài học: chỉ phần MathKids tự viết lại (mục tiêu, khám phá, ghi nhớ, ví dụ). KHÔNG gửi file PDF SGK hay
 *    nội dung trang sách: phần SGK chỉ gửi tên sách, số trang và tên các mục.
 *  – Không gửi tên, email, UID của học sinh.
 */
import { answerText, responseText } from '../../services/exerciseGenerator.js';
import { explainQuestion } from '../../services/explanations.js';
import { BLANK } from '../../data/sample/exerciseTypes.js';
import { getLesson, getTopic } from '../../data/curriculum.js';
import { getLessonContent } from '../../data/lessonContent.js';
import { SGK_BOOKS } from '../../data/sgk.js';
import { clampText, redactPersonal } from './text.js';

const LETTERS = 'ABCDEFGH';

/** Một câu hỏi MathKids viết thành chữ (để AI đọc được). */
export function questionToPlain(q) {
  if (!q) return '';
  const parts = [String(q.prompt || '').trim()];
  if (Array.isArray(q.tokens)) parts.push(q.tokens.map((t) => (t === BLANK ? '…' : t)).join(' '));
  if (q.type === 'column' && q.a != null) parts.push(`Phép tính: ${q.a} ${q.op} ${q.b}`);
  if (q.visual) parts.push(`Hình: ${q.visual}`);
  if (q.type === 'mcq' && Array.isArray(q.options)) parts.push(`Các lựa chọn: ${q.options.map((o, i) => `${LETTERS[i] || '-'}. ${o}`).join('; ')}`);
  if (q.type === 'operator' && Array.isArray(q.options)) parts.push(`Các dấu: ${q.options.join(' ')}`);
  if (q.type === 'order' && Array.isArray(q.numbers)) parts.push(`Các số: ${q.numbers.join(', ')}`);
  if (q.type === 'match' && Array.isArray(q.items)) {
    parts.push(`Cột trái: ${q.items.map((i) => i.left).join('; ')}`);
    parts.push(`Cột phải: ${(q.rightOptions || q.items.map((i) => i.right)).join('; ')}`);
  }
  if (q.type === 'word' && q.unit) parts.push(`Đơn vị của đáp số: ${q.unit}`);
  return parts.filter(Boolean).join('\n');
}

/**
 * Yêu cầu "Vì sao em sai?". source: 'lesson' | 'practice' | 'test'.
 * @returns {{ mode: 'explain', context: object }}
 */
export function buildExplainRequest({ question, response, lessonTitle, source = 'practice' }) {
  const hint = question?.explain || explainQuestion(question) || '';
  const context = {
    question: clampText(questionToPlain(question), 800),
    studentAnswer: clampText(redactPersonal(responseText(question, response)), 200),
    correctAnswer: clampText(answerText(question), 200),
    source,
  };
  if (hint) context.hint = clampText(hint, 500);
  if (lessonTitle) context.lessonTitle = clampText(lessonTitle, 160);
  return { mode: 'explain', context };
}

export function lessonLabel(lessonId) {
  const l = getLesson(lessonId);
  return l ? `Bài ${l.number}. ${l.title}` : '';
}

function topicLabel(lesson) {
  const t = lesson ? getTopic(lesson.topicId) : null;
  return t ? `Chủ đề ${t.number}: ${t.title}` : '';
}

const asText = (x) => (typeof x === 'string' ? x : x && typeof x === 'object' ? [x.title, x.text].filter(Boolean).join(': ') : '');

/** Nội dung bài (MathKids viết lại) gọn trong `max` kí tự – cho chế độ "Hỏi về bài học". */
export function lessonText(lessonId, max = 4000) {
  const c = getLessonContent(lessonId);
  if (!c) return 'Bài này chưa có bài giảng trên MathKids.';
  const lines = [];
  if (c.objectives?.length) lines.push(`Mục tiêu: ${c.objectives.map(asText).join('; ')}`);
  for (const d of c.discovery || []) {
    const text = Array.isArray(d.text) ? d.text.join(' ') : asText(d.text);
    lines.push(`Khám phá – ${d.title}: ${text}`);
  }
  if (c.theory?.length) lines.push(`Ghi nhớ: ${c.theory.map(asText).join(' | ')}`);
  for (const e of c.examples || []) {
    lines.push(`Ví dụ – ${e.title}: ${e.problem} Cách làm: ${(e.steps || []).join(' ')} Đáp số: ${e.answer}`);
  }
  return clampText(lines.join('\n'), max);
}

/** @returns {{ mode: 'lesson', message: string, context: object }} */
export function buildLessonRequest(lessonId, message) {
  const lesson = getLesson(lessonId);
  return {
    mode: 'lesson',
    message,
    context: { title: lessonLabel(lessonId) || 'Bài học', topic: topicLabel(lesson) || undefined, text: lessonText(lessonId) },
  };
}

/** Thông tin SGK của một bài: sách, trang in, các mục (KHÔNG có nội dung trang sách). */
export function textbookInfo(lessonId) {
  const lesson = getLesson(lessonId);
  if (!lesson) return null;
  const c = getLessonContent(lessonId);
  const book = SGK_BOOKS[lesson.book];
  const focus = (c?.textbook?.focus || []).map((f) => ({ page: f.page, label: f.label }));
  return {
    book: book ? `Toán 2 – ${book.label}` : 'Toán 2',
    pages: lesson.endPage && lesson.endPage !== lesson.page ? `trang ${lesson.page}–${lesson.endPage}` : `trang ${lesson.page}`,
    firstPage: lesson.page,
    focus,
  };
}

/** @returns {{ mode: 'textbook', message: string, context: object }} */
export function buildTextbookRequest(lessonId, message) {
  const lesson = getLesson(lessonId);
  const info = textbookInfo(lessonId) || { book: 'Toán 2', pages: 'không rõ', focus: [] };
  const c = getLessonContent(lessonId);
  const summary = c ? [
    c.objectives?.length ? `Mục tiêu: ${c.objectives.map(asText).join('; ')}` : '',
    c.theory?.length ? `Ghi nhớ: ${c.theory.map(asText).join(' | ')}` : '',
  ].filter(Boolean).join('\n') : '';
  const context = {
    title: lessonLabel(lessonId) || 'Bài học',
    topic: topicLabel(lesson) || undefined,
    book: info.book,
    pages: info.pages,
  };
  if (info.focus.length) context.focus = clampText(info.focus.map((f) => `Trang ${f.page}: ${f.label}`).join('\n'), 1200);
  if (summary) context.text = clampText(summary, 2500);
  return { mode: 'textbook', message, context };
}
