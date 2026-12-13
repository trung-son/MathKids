/**
 * HÀNH ĐỘNG TƯƠNG THÍCH v1 TRÊN DỮ LIỆU v2 – hàm thuần (GĐ 2–3).
 * Mỗi hàm làm ĐÚNG như reducer cũ trong ProgressContext (giao diện, cách hiển thị không đổi),
 * nhưng ghi vào cấu trúc v2. Không áp luật học tuần tự (bật ở GĐ 4).
 * Hàm trả về chính đối tượng cũ khi không có gì thay đổi (giống reducer cũ: tránh lưu/vẽ lại thừa).
 */
import { SECTION_KEYS, RECENT_LIMIT, createEmptyLesson, createEmptyProgress, canonicalTests, normalizeOwner, nextTime } from './progressModel.js';

const MAX_RECENT = RECENT_LIMIT; // như v1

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

/**
 * Lưu kết quả bài kiểm tra (như v1: mới nhất trước, giữ 30 bài).
 * GĐ 2: dùng CHUNG quy tắc với phép gộp (canonicalTests: bỏ trùng ID, mới nhất trước theo finishedAt rồi ID, 30 bài)
 * → lưu rồi gộp với thiết bị khác cho cùng một danh sách, không còn dao động 30 ↔ 61.
 */
export function saveTestResult(p, result) {
  return { ...p, tests: canonicalTests([structuredClone(result), ...p.tests]) };
}

export function setNickname(p, name, now) {
  // giữ các trường khác của hồ sơ (ảnh đại diện)
  return { ...p, profile: { ...p.profile, nickname: String(name).slice(0, 30), updatedAt: now } };
}

/** Chọn ảnh đại diện minh hoạ (mã trong danh sách có sẵn). */
export function setAvatar(p, avatar, now) {
  if (typeof avatar !== 'string' || !/^[a-z0-9-]{1,24}$/.test(avatar)) return p;
  if (p.profile?.avatar === avatar) return p;
  return { ...p, profile: { ...p.profile, avatar, updatedAt: now } };
}

export function setSetting(p, key, value, now) {
  if (!['largeText', 'reduceMotion'].includes(key)) return p;
  return { ...p, settings: { ...p.settings, [key]: !!value, updatedAt: now } };
}

/**
 * "Xoá toàn bộ tiến độ" trong Cài đặt (như v1: đưa về trạng thái mặc định). Không đụng tới khoá v1 và bản sao lưu.
 * GĐ 2 – đánh dấu xoá: tăng thế hệ (gen + 1) và ghi thời điểm xoá. Khi gộp, thế hệ mới thắng toàn bộ → dữ liệu trước lần
 * xoá ở cloud / thiết bị khác / tab khác KHÔNG quay lại. Giữ chủ dữ liệu (owner) và đồng hồ logic.
 * @param p   bản tiến độ hiện tại (không truyền → coi như bản rỗng, thế hệ 0)
 * @param now thời điểm (đồng hồ máy) – được nâng theo đồng hồ logic
 */
export function resetProgress(p, now = 0) {
  const t = nextTime(p, now);
  return { ...createEmptyProgress(), owner: normalizeOwner(p?.owner), gen: (Number.isInteger(p?.gen) && p.gen >= 0 ? p.gen : 0) + 1, resetAt: t, clock: t };
}
