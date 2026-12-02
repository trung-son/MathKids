/**
 * GỘP TIẾN ĐỘ v2 – hàm thuần (GĐ 1: chưa được website sử dụng).
 * merge(a, b) giao hoán, kết hợp và luỹ đẳng: gộp theo thứ tự nào, gộp lặp lại bao nhiêu lần cũng cùng kết quả.
 *   – thời điểm hoàn thành / xem / mở SGK: lấy SỚM NHẤT có ở một bên;
 *   – bước khám phá, ví dụ đã xong: hợp;
 *   – lượt thử câu hỏi: hợp theo ID lượt thử (lượt trên 2 thiết bị khác ID → giữ cả hai, không đếm trùng, không mất);
 *   – quyền di sản: có ở một bên là có (không bao giờ gỡ);
 *   – luyện tập, bài kiểm tra: hợp theo ID;
 *   – hồ sơ, cài đặt: bản sửa sau cùng (updatedAt) thắng, trùng thời điểm thì so sánh nội dung (cố định);
 *   – bài vừa học: thời điểm mới nhất của mỗi bài, giữ 8 bài gần nhất (danh sách "gần đây" vốn có giới hạn như v1).
 * Gộp dữ liệu khách vào tài khoản chỉ qua mergeGuestIntoAccount(…, { confirmed: true }).
 */
import { SECTION_KEYS, LEGACY_ACCESS, COMPLETION_SOURCES, normalizeProgress, normalizeLesson } from './progressModel.js';

const RECENT_LIMIT = 8;
const key = (x) => JSON.stringify(x);
/** Chọn một trong hai giá trị theo thứ tự tổng cố định (để phép gộp giao hoán, kết hợp). */
const pickStable = (x, y) => (key(x) >= key(y) ? x : y);
const minTime = (x, y) => (x == null ? (y ?? null) : y == null ? x : Math.min(x, y));
const sortedUnion = (a = [], b = []) => [...new Set([...a, ...b])].sort((x, y) => x - y);

function mergeById(a = [], b = [], sortFn) {
  const map = new Map();
  for (const item of [...a, ...b]) map.set(item.id, map.has(item.id) ? pickStable(map.get(item.id), item) : item);
  return [...map.values()].sort(sortFn);
}

function mergeAttempts(ea, eb) {
  const attempts = {};
  for (const src of [ea?.attempts || {}, eb?.attempts || {}]) {
    for (const [id, at] of Object.entries(src)) attempts[id] = attempts[id] ? pickStable(attempts[id], at) : at;
  }
  return { attempts };
}

export function mergeLesson(rawA, rawB) {
  const A = normalizeLesson(rawA);
  const B = normalizeLesson(rawB);
  const L = normalizeLesson({});
  for (const k of SECTION_KEYS) {
    const s = minTime(A.seen[k], B.seen[k]);
    if (s != null) L.seen[k] = s;
    const d = minTime(A.sections[k]?.doneAt, B.sections[k]?.doneAt);
    if (d != null) L.sections[k] = { doneAt: d };
  }
  L.discoverySeen = sortedUnion(A.discoverySeen, B.discoverySeen);
  L.examplesDone = sortedUnion(A.examplesDone, B.examplesDone);
  L.textbookOpenedAt = minTime(A.textbookOpenedAt, B.textbookOpenedAt);
  for (const qid of new Set([...Object.keys(A.answers), ...Object.keys(B.answers)])) L.answers[qid] = mergeAttempts(A.answers[qid], B.answers[qid]);
  L.completedAt = minTime(A.completedAt, B.completedAt);
  if (L.completedAt != null) {
    // nguồn hoàn thành đi theo bên hoàn thành sớm nhất; trùng thời điểm → thứ tự cố định trong COMPLETION_SOURCES
    const cands = [A, B].filter((x) => x.completedAt === L.completedAt).map((x) => x.source);
    L.source = cands.sort((x, y) => COMPLETION_SOURCES.indexOf(x) - COMPLETION_SOURCES.indexOf(y))[0];
  }
  L.access = A.access === LEGACY_ACCESS || B.access === LEGACY_ACCESS ? LEGACY_ACCESS : null;
  L.markedAt = minTime(A.markedAt, B.markedAt); // chỉ dùng tới GĐ 4 (khi còn nút đánh dấu); gộp Cloud bắt đầu từ GĐ 6
  L.updatedAt = Math.max(A.updatedAt, B.updatedAt);
  return L;
}

const lww = (x, y) => (x.updatedAt !== y.updatedAt ? (x.updatedAt > y.updatedAt ? x : y) : pickStable(x, y));

function mergePlain(a, b) {
  if (a == null) return b == null ? null : structuredClone(b);
  if (b == null) return structuredClone(a);
  const isObj = (x) => x != null && typeof x === 'object' && !Array.isArray(x);
  if (!isObj(a) || !isObj(b)) return structuredClone(pickStable(a, b));
  const out = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) out[k] = mergePlain(a[k], b[k]);
  return out;
}

export function mergeProgress(rawA, rawB) {
  const a = normalizeProgress(rawA);
  const b = normalizeProgress(rawB);
  const out = normalizeProgress({});
  out.migratedFrom = a.migratedFrom === 'v1' || b.migratedFrom === 'v1' ? 'v1' : null;
  out.migratedAt = minTime(a.migratedAt, b.migratedAt);
  out.profile = { ...lww(a.profile, b.profile) };
  out.settings = { ...lww(a.settings, b.settings) };

  const recent = new Map();
  for (const r of [...a.recentLessons, ...b.recentLessons]) recent.set(r.lessonId, Math.max(recent.get(r.lessonId) ?? -Infinity, r.at));
  out.recentLessons = [...recent.entries()]
    .map(([lessonId, at]) => ({ lessonId, at }))
    .sort((x, y) => y.at - x.at || (x.lessonId < y.lessonId ? -1 : x.lessonId > y.lessonId ? 1 : 0))
    .slice(0, RECENT_LIMIT);

  for (const id of new Set([...Object.keys(a.lessons), ...Object.keys(b.lessons)])) out.lessons[id] = mergeLesson(a.lessons[id], b.lessons[id]);

  const byTimeThenId = (tf) => (x, y) => (tf(x) ?? 0) - (tf(y) ?? 0) || (x.id < y.id ? -1 : x.id > y.id ? 1 : 0);
  out.practiceSessions = mergeById(a.practiceSessions, b.practiceSessions, byTimeThenId((s) => s.at));
  // bài kiểm tra: mới nhất trước (như v1), không cắt bớt khi gộp
  out.tests = mergeById(a.tests, b.tests, (x, y) => (y.finishedAt ?? 0) - (x.finishedAt ?? 0) || (x.id < y.id ? -1 : x.id > y.id ? 1 : 0));
  out.orphans = mergePlain(a.orphans, b.orphans);
  return out;
}

/** Gộp tiến độ khách vào tài khoản – CHỈ khi người dùng đã xác nhận. */
export function mergeGuestIntoAccount(account, guest, { confirmed } = {}) {
  if (confirmed !== true) return { merged: false, progress: normalizeProgress(account) };
  return { merged: true, progress: mergeProgress(account, guest) };
}
