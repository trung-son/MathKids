/**
 * GHI NHẬN TIẾN ĐỘ 8 PHẦN CỦA BÀI HỌC (GĐ 3) – hàm thuần, không phụ thuộc React hay LocalStorage.
 *
 * GĐ 3 CHỈ GHI NHẬN, CHƯA KHÓA: các hàm ở đây không kiểm tra bài/phần đã mở hay chưa
 * (luật mở khóa trong sequence.js giữ nguyên, chưa được áp dụng). Điều kiện hoàn thành từng phần dùng lại
 * đúng autoCriteriaMet / confirmCriteriaMet của sequence.js để GĐ 4 không phải ghi nhận lại.
 *
 *   objectives  – nút "Tiếp tục"                                   (xác nhận)
 *   warmUp      – câu khởi động đã có ≥ 1 lượt thử (sai vẫn tính)     (tự động)
 *   discovery   – đã thực sự xem mọi bước + nút "Hoàn thành khám phá" (xác nhận, cần đủ bước)
 *   theory      – nút "Em đã hiểu"                                   (xác nhận)
 *   examples    – mọi ví dụ của bài đã mở hết lời giải (số ví dụ lấy từ nội dung, vd. bài 5 có 5)  (tự động)
 *   practice    – mọi câu Thực hành đã có ≥ 1 lượt thử               (tự động)
 *   application – mọi câu Vận dụng đã có ≥ 1 lượt thử                (tự động)
 *   textbook    – đã mở SGK từ trang bài + nút "Em đã xem SGK"        (xác nhận, cần đã mở)
 *
 * Quy tắc dữ liệu:
 *   – sections[key].doneAt ghi MỘT lần, không bao giờ đổi hay xoá (mở lại, làm sai, làm lại đều giữ nguyên).
 *   – discoverySeen / examplesDone chỉ thêm, không bớt; textbookOpenedAt giữ lần mở đầu tiên.
 *   – Không ghi completedAt của bài (để GĐ 4 – khi áp dụng khóa – quyết định qua reconcileLesson).
 *   – Không có thay đổi → trả về đúng đối tượng cũ (không ghi LocalStorage thừa).
 */
import { SECTION_KEYS, createEmptyLesson } from './progressModel.js';
import { autoCriteriaMet, confirmCriteriaMet } from './sequence.js';

export const AUTO_SECTIONS = ['warmUp', 'examples', 'practice', 'application'];
export const CONFIRM_SECTIONS = ['objectives', 'discovery', 'theory', 'textbook'];

const isDone = (L, key) => L?.sections?.[key]?.doneAt != null;
const isTime = (x) => typeof x === 'number' && Number.isFinite(x) && x >= 0;

/** Chạy fn trên bản sao của bài; fn trả về true nếu có thay đổi. Không đổi → trả về p cũ. */
function withLesson(p, lessonId, fn) {
  const L = structuredClone(p.lessons[lessonId] || createEmptyLesson());
  if (!fn(L)) return p;
  return { ...p, lessons: { ...p.lessons, [lessonId]: L } };
}

/** Ghi doneAt cho các phần tự động đã đủ điều kiện (sửa trực tiếp L). Trả về true nếu có phần mới xong. */
function settle(L, spec, now) {
  let changed = false;
  for (const key of AUTO_SECTIONS) {
    if (isDone(L, key) || !autoCriteriaMet(L, spec, key)) continue;
    L.sections[key] = { doneAt: now };
    changed = true;
  }
  if (changed) L.updatedAt = now;
  return changed;
}

/** Chốt các phần tự động của một bài (dùng sau khi ghi câu trả lời). Bài chưa có bản ghi → không tạo. */
export function settleSections(p, lessonId, spec, now) {
  if (!spec || !p.lessons[lessonId]) return p;
  return withLesson(p, lessonId, (L) => settle(L, spec, now));
}

const fail = (p, reason) => ({ progress: p, ok: false, reason });

/** Nút xác nhận: Tiếp tục (objectives) / Hoàn thành khám phá / Em đã hiểu / Em đã xem SGK. */
export function confirmSection(p, lessonId, key, spec, now) {
  if (!spec) return fail(p, 'unknown-lesson');
  const confirmable = CONFIRM_SECTIONS.includes(key) || (key === 'warmUp' && spec.warmUpIds.length === 0);
  if (!confirmable) return fail(p, 'not-confirmable');
  const L0 = p.lessons[lessonId];
  if (isDone(L0, key)) return { progress: p, ok: true, reason: 'already-done' };
  if (!confirmCriteriaMet(L0 || createEmptyLesson(), spec, key)) return fail(p, 'criteria-not-met');
  const progress = withLesson(p, lessonId, (L) => {
    L.sections[key] = { doneAt: now };
    L.updatedAt = now;
    settle(L, spec, now);
    return true;
  });
  return { progress, ok: true, reason: null };
}

/** Bước khám phá thứ stepIndex đã thực sự hiển thị trước mắt học sinh. */
export function markDiscoveryStepSeen(p, lessonId, stepIndex, spec, now) {
  if (!spec || !Number.isInteger(stepIndex) || stepIndex < 0 || stepIndex >= spec.discoverySteps) return p;
  if ((p.lessons[lessonId]?.discoverySeen || []).includes(stepIndex)) return p;
  return withLesson(p, lessonId, (L) => {
    L.discoverySeen = [...L.discoverySeen, stepIndex].sort((a, b) => a - b);
    L.updatedAt = now;
    return true;
  });
}

/** Ví dụ thứ exampleIndex đã mở hết lời giải. */
export function markExampleDone(p, lessonId, exampleIndex, spec, now) {
  if (!spec || !Number.isInteger(exampleIndex) || exampleIndex < 0 || exampleIndex >= spec.exampleCount) return p;
  if ((p.lessons[lessonId]?.examplesDone || []).includes(exampleIndex)) return p;
  return withLesson(p, lessonId, (L) => {
    L.examplesDone = [...L.examplesDone, exampleIndex].sort((a, b) => a - b);
    L.updatedAt = now;
    settle(L, spec, now);
    return true;
  });
}

/** Đã mở SGK từ trang bài học (chỉ ghi lần đầu). */
export function markTextbookOpened(p, lessonId, spec, now) {
  if (!spec || !isTime(now)) return p;
  if (p.lessons[lessonId]?.textbookOpenedAt != null) return p;
  return withLesson(p, lessonId, (L) => {
    L.textbookOpenedAt = now;
    L.updatedAt = now;
    return true;
  });
}

/** Dữ liệu hiển thị cho trang bài học: phần nào đã xong, bước/ví dụ đã xem, đã mở SGK chưa. */
export function lessonSectionView(L, spec) {
  const done = Object.fromEntries(SECTION_KEYS.map((k) => [k, isDone(L, k)]));
  const discoverySeen = new Set(L?.discoverySeen || []);
  const examplesDone = new Set(L?.examplesDone || []);
  const steps = spec?.discoverySteps || 0;
  return {
    done,
    doneCount: SECTION_KEYS.filter((k) => done[k]).length,
    discoverySeen,
    discoveryAllSeen: steps > 0 && Array.from({ length: steps }, (_, i) => i).every((i) => discoverySeen.has(i)),
    examplesDone,
    textbookOpened: L?.textbookOpenedAt != null,
  };
}
