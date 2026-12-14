/**
 * Xử lý chữ trước khi gửi cho Trợ lý AI (hàm thuần, không React).
 *  – Giới hạn câu hỏi 500 kí tự (Worker cũng kiểm tra lại).
 *  – Che email / số điện thoại em lỡ gõ vào (không gửi thông tin cá nhân cho mô hình).
 *  – Lịch sử hội thoại gửi kèm: chỉ 6 lượt gần nhất, mỗi lượt tối đa 600 kí tự.
 */
export const MAX_QUESTION_CHARS = 500;
export const HISTORY_ITEMS = 6;
export const HISTORY_CHARS = 600;

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
// Số điện thoại Việt Nam: bắt đầu bằng 0 hoặc +84, tổng cộng 9–11 chữ số, có thể cách nhau bởi dấu cách / chấm / gạch
const PHONE_RE = /(?<![\d])(?:\+84|0)(?:[ .-]?\d){8,10}(?![\d])/g;

export function redactPersonal(text) {
  return String(text ?? '').replace(EMAIL_RE, '[email đã ẩn]').replace(PHONE_RE, '[số điện thoại đã ẩn]');
}

export const hasPersonalInfo = (text) => redactPersonal(text) !== String(text ?? '');

export function clampText(text, max) {
  const cps = [...String(text ?? '')];
  return cps.length <= max ? cps.join('') : `${cps.slice(0, max - 1).join('')}…`;
}

export const charLength = (text) => [...String(text ?? '')].length;

/** Câu hỏi của em: bỏ khoảng trắng thừa, che thông tin cá nhân. */
export function prepareQuestion(text) {
  return redactPersonal(String(text ?? '').replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim());
}

/** Các lượt trước trong cùng cuộc trò chuyện (chỉ lượt đã xong, không lỗi). */
export function historyForRequest(messages, { items = HISTORY_ITEMS, chars = HISTORY_CHARS } = {}) {
  return (messages || [])
    .filter((m) => (m.role === 'user' || m.role === 'assistant') && m.status === 'done' && typeof m.text === 'string' && m.text.trim())
    .slice(-items)
    .map((m) => ({ role: m.role, text: clampText(redactPersonal(m.text), chars) }));
}
