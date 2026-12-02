/**
 * HÀNH ĐỘNG TƯƠNG THÍCH v1 TRÊN DỮ LIỆU v2 – hàm thuần (GĐ 2–3).
 * Mỗi hàm làm ĐÚNG như reducer cũ trong ProgressContext (giao diện, cách hiển thị không đổi),
 * nhưng ghi vào cấu trúc v2. Không áp luật học tuần tự (bật ở GĐ 4).
 * Hàm trả về chính đối tượng cũ khi không có gì thay đổi (giống reducer cũ: tránh lưu/vẽ lại thừa).
 */
import { SECTION_KEYS, createEmptyLesson, createEmptyProgress } from './progressModel.js';

const MAX_RECENT = 8; // như v1
const MAX_TESTS = 30; // như v1 (giữ nguyên hành vi lưu bài kiểm tra)

function withLesson(p, lessonId, fn) {
  const L = structuredClone(p.lessons[lessonId] || createEmptyLesson());
  fn(L);
  return { ...p, lessons: { ...p.lessons, [lessonId]: L } };
}

/**
 * Nút "Đánh dấu đã học" / "Bỏ đánh dấu" (còn tới GĐ 4): chỉ bật/tắt markedAt.
 * completedAt của mô hình mới KHÔNG bị nút này thêm hay xoá.
 */
export function toggleLessonMark(p, lessonId, now) {
  return withLesson(p, lessonId, (L) => {
    L.markedAt = L.markedAt != null ? null : now;
    L.updatedAt = now;
  });
}

/** Ghi bài vừa mở (như v1: đã đứng đầu thì thôi; bỏ trùng; tối đa 8). */
export function visitLesson(p, lessonId, now) {
  if (p.recentLessons[0]?.lessonId === lessonId) return p;
  const rest = p.recentLessons.filter((r) => r.lessonId !== lessonId);
  return { ...p, recentLessons: [{ lessonId, at: now }, ...rest].slice(0, MAX_RECENT) };
}

/** Một lượt luyện tập: lưu thành bản ghi có ID (tổng hợp tính lại từ bản ghi – không đếm trùng khi gộp). */
export function recordPracticeSession(p, results, { id, at }) {
  const items = (results || []).map((r) => ({ lessonId: r.lessonId, correct: !!r.correct }));
  return { ...p, practiceSessions: [...p.practiceSessions, { id, kind: 'session', at, items }] };
}

/** Đánh dấu "đã xem" một phần (như v1: đã xem thì không đổi gì). Không tính là hoàn thành phần. */
export function markSectionSeen(p, lessonId, key, now) {
  if (!SECTION_KEYS.includes(key)) return p;
  if (p.lessons[lessonId]?.seen?.[key] != null) return p;
  return withLesson(p, lessonId, (L) => {
    L.seen[key] = now;
    L.updatedAt = now;
  });
}

/** Một lượt trả lời câu hỏi trong bài: thêm lượt thử có ID riêng (v1 chỉ giữ lần gần nhất; v2 giữ mọi lượt). */
export function recordLessonAnswer(p, lessonId, questionId, attempt) {
  if (p.lessons[lessonId]?.answers?.[questionId]?.attempts?.[attempt.id]) return p;
  return withLesson(p, lessonId, (L) => {
    const entry = L.answers[questionId] || { attempts: {} };
    entry.attempts[attempt.id] = { correct: !!attempt.correct, at: attempt.at };
    L.answers[questionId] = entry;
    L.updatedAt = attempt.at;
  });
}

/** Lưu kết quả bài kiểm tra (như v1: mới nhất trước, giữ 30 bài). */
export function saveTestResult(p, result) {
  return { ...p, tests: [structuredClone(result), ...p.tests].slice(0, MAX_TESTS) };
}

export function setNickname(p, name, now) {
  return { ...p, profile: { nickname: String(name).slice(0, 30), updatedAt: now } };
}

export function setSetting(p, key, value, now) {
  if (!['largeText', 'reduceMotion'].includes(key)) return p;
  return { ...p, settings: { ...p.settings, [key]: !!value, updatedAt: now } };
}

/** "Xoá dữ liệu" trong Cài đặt (như v1: đưa về trạng thái mặc định). Không đụng tới khoá v1 và bản sao lưu. */
export function resetProgress() {
  return createEmptyProgress();
}
