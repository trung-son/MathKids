/**
 * HỌC TUẦN TỰ TRONG BÀI – phần bổ sung (hàm thuần). Dùng lại nguyên luật trong sequence.js.
 *
 * Điều chỉnh sau GĐ 4 (theo yêu cầu): cả 75 bài học tự do; trong một bài, mỗi lúc chỉ học MỘT phần,
 * đi tiếp bằng "Tiếp tục" (khi phần hiện tại đã đạt điều kiện), xem lại bằng "Quay lại".
 * Không lưu thêm "phần hiện tại": phần đang học = phần chưa hoàn thành đầu tiên (suy ra từ sections/completedAt).
 *
 *   – reconcileLessonIfChanged: như reconcileLesson nhưng KHÔNG tạo đối tượng mới khi không có gì thay đổi
 *     (gọi khi mở bài / tải lại không ghi LocalStorage thừa) và không tạo bản ghi cho bài chưa có dữ liệu.
 *   – reconcileAll: đối chiếu mọi bài (vd. bài đã đủ 8 phần nhưng chưa ghi hoàn thành). Gọi khi tải dữ liệu,
 *     sau mỗi thay đổi tiến độ, sau khi gộp.
 *   – mergeAndReconcile: gộp hai bản tiến độ (merge.js) rồi đối chiếu lại.
 *   – lessonCursor: phần bắt đầu khi vào bài, phần xa nhất được xem, số phần đã xong.
 *   – lessonStatus: 'done' | 'in-progress' | 'new'.
 *   – resumeLessonId: bài cho nút "Học tiếp".
 * Không tạo completedAt giả: chỉ reconcileLesson (đủ 8 phần) mới ghi completedAt; đã có thì giữ nguyên.
 */
import { SECTION_KEYS } from './progressModel.js';
import { reconcileLesson, sectionStates } from './sequence.js';
import { mergeProgress } from './merge.js';

const sameSections = (a, b) => SECTION_KEYS.every((k) => (a?.sections?.[k]?.doneAt ?? null) === (b?.sections?.[k]?.doneAt ?? null));

export function reconcileLessonIfChanged(p, lessonId, spec, order, now) {
  const before = p.lessons[lessonId];
  if (!before || !spec || before.completedAt) return p;
  const next = reconcileLesson(p, lessonId, spec, order, now);
  const after = next.lessons[lessonId];
  if (next === p || (after.completedAt === before.completedAt && sameSections(before, after))) return p;
  return next;
}

export function reconcileAll(p, specs, order, now) {
  let q = p;
  for (const id of order) q = reconcileLessonIfChanged(q, id, specs.get(id), order, now);
  return q;
}

export function mergeAndReconcile(a, b, specs, order, now) {
  return reconcileAll(mergeProgress(a, b), specs, order, now);
}

/**
 * Vị trí học trong một bài:
 *   start    – phần mở ra khi vào bài: phần chưa hoàn thành đầu tiên; bài đã hoàn thành → phần 1 (xem lại)
 *   maxIndex – phần xa nhất được xem (các phần đã mở theo luật: phần trước đã xong); không nhảy cóc quá phần này
 *   doneCount, done – số phần đã hoàn thành; bài đã hoàn thành chưa (A/B/v2 → coi như xong cả 8 phần)
 */
export function lessonCursor(p, lessonId) {
  const states = sectionStates(p, lessonId);
  const done = !!p.lessons[lessonId]?.completedAt;
  let maxIndex = 0;
  states.forEach((s, i) => { if (s.unlocked) maxIndex = i; });
  const current = states.findIndex((s) => s.current);
  const start = done ? 0 : current >= 0 ? current : maxIndex;
  return { start, maxIndex, doneCount: states.filter((s) => s.done).length, done, states };
}

// Hoạt động học thật (kể cả dữ liệu v1: "đã xem" phần, câu trả lời). Chỉ mở bài mà chưa làm gì → vẫn là bài mới.
const hasActivity = (L) => !!L && (
  SECTION_KEYS.some((k) => L.sections?.[k]?.doneAt != null || L.seen?.[k] != null)
  || Object.keys(L.answers || {}).length > 0
  || (L.discoverySeen || []).length > 0
  || (L.examplesDone || []).length > 0
  || L.textbookOpenedAt != null
);

/** 'done' – đã hoàn thành · 'in-progress' – đã có hoạt động học (kể cả câu trả lời từ v1) · 'new' – chưa học. */
export function lessonStatus(p, lessonId) {
  const L = p.lessons[lessonId];
  if (L?.completedAt) return 'done';
  return hasActivity(L) ? 'in-progress' : 'new';
}

/** Nút "Học tiếp": bài đang học dở mở gần đây nhất; không có → bài đầu tiên chưa hoàn thành; xong hết → null. */
export function resumeLessonId(p, order) {
  const recent = (p.recentLessons || []).find((r) => order.includes(r.lessonId) && lessonStatus(p, r.lessonId) === 'in-progress');
  if (recent) return recent.lessonId;
  return order.find((id) => !p.lessons[id]?.completedAt) || null;
}
