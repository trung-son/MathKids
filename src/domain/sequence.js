/**
 * LUẬT HỌC TUẦN TỰ – hàm thuần.
 *
 * Mở bài (điều chỉnh sau GĐ 4 theo yêu cầu): cả 75 bài đều mở tự do – không cần hoàn thành bài trước.
 *          Trường access: 'v1-legacy' vẫn được giữ nguyên trong dữ liệu (chuyển đổi, gộp không đổi) nhưng không
 *          còn quyết định việc mở bài.
 * Mở phần: phần 1 luôn mở (khi bài mở); phần i mở khi phần i−1 đã xong; bài đã hoàn thành → mở mọi phần.
 * Hoàn thành phần (doneAt, đã xong thì giữ nguyên):
 *   objectives  – xác nhận "Tiếp tục"                      (confirm)
 *   warmUp      – câu khởi động đã có ≥ 1 lượt thử           (tự động; bài không có câu khởi động → confirm)
 *   discovery   – đã xem mọi bước + xác nhận "Hoàn thành"    (confirm, cần đủ bước)
 *   theory      – xác nhận "Em đã hiểu"                      (confirm)
 *   examples    – tự động khi mọi ví dụ đã mở hết lời giải, HOẶC xác nhận "Tiếp tục" (GĐ 1.1: xem lời giải là
 *                 KHÔNG bắt buộc. Bỏ qua thì chỉ ghi doneAt của phần; examplesDone chỉ ghi ví dụ đã thật sự mở hết lời giải)
 *   practice    – mọi câu Thực hành đã có ≥ 1 lượt thử        (tự động; sai vẫn tính đã thử)
 *   application – mọi câu Vận dụng đã có ≥ 1 lượt thử         (tự động)
 *   textbook    – xác nhận "Hoàn thành bài"                  (confirm; KHÔNG bắt buộc mở SGK – SGK chỉ để tham khảo.
 *                 Mở SGK vẫn được ghi ở textbookOpenedAt nhưng không phải điều kiện và không tự hoàn thành phần)
 * Đủ 8 phần → tự ghi completedAt (source 'v2'). completedAt không bao giờ bị xoá hay đổi.
 * Câu hỏi bổ sung sau khi một phần/bài đã xong không mở lại phần/bài đó (vì doneAt/completedAt được giữ nguyên).
 */
import { SECTION_KEYS, createEmptyLesson, isAttempted } from './progressModel.js';

const AUTO = new Set(['warmUp', 'examples', 'practice', 'application']);
/** Phần tự động nhưng vẫn cho xác nhận bằng nút "Tiếp tục" (không bắt buộc đạt điều kiện tự động). */
const AUTO_OR_CONFIRM = new Set(['examples']);

/** Thông số một bài lấy từ nội dung đã xác minh (lessonContent). */
export function lessonSpecFromContent(content) {
  const warmUpIds = content?.warmUp?.question?.id ? [content.warmUp.question.id] : [];
  const practiceIds = (content?.practice || []).map((q) => q.id);
  const applicationIds = (content?.application || []).map((q) => q.id);
  return {
    warmUpIds,
    practiceIds,
    applicationIds,
    questionIds: [...warmUpIds, ...practiceIds, ...applicationIds],
    discoverySteps: (content?.discovery || []).length,
    exampleCount: (content?.examples || []).length,
  };
}

/* ---------------- Mở khóa ---------------- */

/** Mọi bài có trong chương trình đều mở (học tự do giữa các bài; tuần tự chỉ áp dụng cho 8 phần TRONG một bài). */
export function isLessonUnlocked(p, order, lessonId) {
  return order.indexOf(lessonId) >= 0;
}

/** Bài đầu tiên (theo thứ tự chương trình) chưa hoàn thành (null nếu đã hoàn thành hết). */
export function nextLessonId(p, order) {
  return order.find((id) => !p.lessons[id]?.completedAt && isLessonUnlocked(p, order, id)) || null;
}

const isSectionDone = (L, key) => !!L?.completedAt || !!L?.sections?.[key]?.doneAt;

/** Trạng thái 8 phần: { key, done, unlocked, current }. */
export function sectionStates(p, lessonId) {
  const L = p.lessons[lessonId];
  let currentFound = false;
  return SECTION_KEYS.map((key, i) => {
    const done = isSectionDone(L, key);
    const unlocked = !!L?.completedAt || i === 0 || isSectionDone(L, SECTION_KEYS[i - 1]);
    const current = !currentFound && unlocked && !done;
    if (current) currentFound = true;
    return { key, done, unlocked, current };
  });
}

export const isSectionUnlocked = (p, lessonId, key) => sectionStates(p, lessonId).find((s) => s.key === key)?.unlocked === true;
export const currentSectionKey = (p, lessonId) => sectionStates(p, lessonId).find((s) => s.current)?.key || null;

/* ---------------- Điều kiện hoàn thành ---------------- */

const allAttempted = (L, ids) => ids.every((q) => isAttempted(L, q));
const coversRange = (list, n) => n > 0 && Array.from({ length: n }, (_, i) => i).every((i) => list.includes(i));

/** Điều kiện tự động của một phần (chỉ phần AUTO). */
export function autoCriteriaMet(L, spec, key) {
  if (!L) return false;
  switch (key) {
    case 'warmUp': return spec.warmUpIds.length > 0 && allAttempted(L, spec.warmUpIds);
    case 'examples': return coversRange(L.examplesDone, spec.exampleCount);
    case 'practice': return allAttempted(L, spec.practiceIds);
    case 'application': return allAttempted(L, spec.applicationIds);
    default: return false;
  }
}

/** Điều kiện để nút xác nhận của một phần được phép hoàn thành phần đó. */
export function confirmCriteriaMet(L, spec, key) {
  switch (key) {
    case 'objectives':
    case 'theory': return true;
    case 'warmUp': return spec.warmUpIds.length === 0; // có câu khởi động thì hoàn thành tự động, không qua nút
    case 'discovery': return coversRange(L?.discoverySeen || [], spec.discoverySteps);
    case 'examples': return true; // GĐ 1.1: xem lời giải không bắt buộc – bấm "Tiếp tục" là đủ
    case 'textbook': return true; // không còn bắt buộc mở SGK (chỉ cần học sinh bấm "Hoàn thành bài")
    default: return false;
  }
}

/* ---------------- Sự kiện (trả về bản tiến độ mới, không sửa bản cũ) ---------------- */

function withLesson(p, lessonId, fn) {
  const L = structuredClone(p.lessons[lessonId] || createEmptyLesson());
  fn(L);
  return { ...p, lessons: { ...p.lessons, [lessonId]: L } };
}

/** Lần lượt hoàn thành các phần tự động đang mở, rồi tự hoàn thành bài khi đủ 8 phần. */
export function reconcileLesson(p, lessonId, spec, order, now) {
  if (!isLessonUnlocked(p, order, lessonId)) return p;
  const L0 = p.lessons[lessonId];
  if (L0?.completedAt) return p;
  return withLesson(p, lessonId, (L) => {
    for (const key of SECTION_KEYS) {
      if (L.sections[key]?.doneAt) continue;
      if (AUTO.has(key) && autoCriteriaMet(L, spec, key)) {
        L.sections[key] = { doneAt: now };
        L.updatedAt = now;
        continue;
      }
      break; // phần đầu tiên chưa xong: dừng (các phần sau còn khóa)
    }
    if (SECTION_KEYS.every((k) => L.sections[k]?.doneAt)) {
      L.completedAt = now;
      L.source = 'v2';
      L.updatedAt = now;
    }
  });
}

const fail = (p, reason) => ({ progress: p, ok: false, reason });

function guard(p, order, lessonId, key) {
  if (!isLessonUnlocked(p, order, lessonId)) return 'lesson-locked';
  if (key && !isSectionUnlocked(p, lessonId, key)) return 'section-locked';
  return null;
}

/** Nút xác nhận của một phần (Tiếp tục / Hoàn thành khám phá / Em đã hiểu / Em đã xem SGK). */
export function confirmSection(p, lessonId, key, spec, order, now) {
  const g = guard(p, order, lessonId, key);
  if (g) return fail(p, g);
  const L = p.lessons[lessonId];
  if (isSectionDone(L, key)) return { progress: p, ok: true, reason: 'already-done' };
  if (AUTO.has(key) && !AUTO_OR_CONFIRM.has(key) && !(key === 'warmUp' && spec.warmUpIds.length === 0)) return fail(p, 'not-confirmable');
  if (!confirmCriteriaMet(L, spec, key)) return fail(p, 'criteria-not-met');
  const next = withLesson(p, lessonId, (X) => {
    X.sections[key] = { doneAt: now };
    X.updatedAt = now;
  });
  return { progress: reconcileLesson(next, lessonId, spec, order, now), ok: true, reason: null };
}

/** Ghi một lượt thử (attempt.id do lớp trên sinh – duy nhất trên mọi thiết bị). */
export function recordAttempt(p, lessonId, questionId, attempt, spec, order) {
  if (!spec.questionIds.includes(questionId)) return fail(p, 'unknown-question');
  const g = guard(p, order, lessonId, null);
  if (g) return fail(p, g);
  if (!attempt || typeof attempt.id !== 'string' || typeof attempt.correct !== 'boolean' || typeof attempt.at !== 'number') return fail(p, 'invalid-attempt');
  if (p.lessons[lessonId]?.answers?.[questionId]?.attempts?.[attempt.id]) return { progress: p, ok: true, reason: 'duplicate-attempt' };
  const next = withLesson(p, lessonId, (L) => {
    const entry = L.answers[questionId] || { attempts: {} };
    entry.attempts[attempt.id] = { correct: attempt.correct, at: attempt.at };
    L.answers[questionId] = entry;
    L.updatedAt = attempt.at;
  });
  return { progress: reconcileLesson(next, lessonId, spec, order, attempt.at), ok: true, reason: null };
}

/** Đã hiển thị bước khám phá thứ stepIndex. */
export function markDiscoveryStepSeen(p, lessonId, stepIndex, spec, order, now) {
  const g = guard(p, order, lessonId, 'discovery');
  if (g) return fail(p, g);
  if (!Number.isInteger(stepIndex) || stepIndex < 0 || stepIndex >= spec.discoverySteps) return fail(p, 'invalid-step');
  if ((p.lessons[lessonId]?.discoverySeen || []).includes(stepIndex)) return { progress: p, ok: true, reason: 'already-seen' };
  const next = withLesson(p, lessonId, (L) => {
    L.discoverySeen = [...L.discoverySeen, stepIndex].sort((a, b) => a - b);
    L.updatedAt = now;
  });
  return { progress: next, ok: true, reason: null };
}

/** Ví dụ thứ exampleIndex đã mở hết lời giải. */
export function markExampleDone(p, lessonId, exampleIndex, spec, order, now) {
  const g = guard(p, order, lessonId, 'examples');
  if (g) return fail(p, g);
  if (!Number.isInteger(exampleIndex) || exampleIndex < 0 || exampleIndex >= spec.exampleCount) return fail(p, 'invalid-example');
  if ((p.lessons[lessonId]?.examplesDone || []).includes(exampleIndex)) return { progress: p, ok: true, reason: 'already-done' };
  const next = withLesson(p, lessonId, (L) => {
    L.examplesDone = [...L.examplesDone, exampleIndex].sort((a, b) => a - b);
    L.updatedAt = now;
  });
  return { progress: reconcileLesson(next, lessonId, spec, order, now), ok: true, reason: null };
}

/** Đã mở SGK từ phần "Sách giáo khoa" của bài. */
export function markTextbookOpened(p, lessonId, spec, order, now) {
  const g = guard(p, order, lessonId, 'textbook');
  if (g) return fail(p, g);
  if (p.lessons[lessonId]?.textbookOpenedAt != null) return { progress: p, ok: true, reason: 'already-opened' };
  const next = withLesson(p, lessonId, (L) => {
    L.textbookOpenedAt = now;
    L.updatedAt = now;
  });
  return { progress: next, ok: true, reason: null };
}
