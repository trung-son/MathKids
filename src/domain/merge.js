/**
 * GỘP TIẾN ĐỘ v2 – hàm thuần (GĐ 1: chưa được website sử dụng).
 * merge(a, b) giao hoán, kết hợp và luỹ đẳng: gộp theo thứ tự nào, gộp lặp lại bao nhiêu lần cũng cùng kết quả.
 *   – thời điểm hoàn thành / xem / mở SGK: lấy SỚM NHẤT có ở một bên;
 *   – bước khám phá, ví dụ đã xong: hợp;
 *   – lượt thử câu hỏi: hợp theo ID lượt thử (lượt trên 2 thiết bị khác ID → giữ cả hai, không đếm trùng, không mất);
 *   – quyền di sản: có ở một bên là có (không bao giờ gỡ);
 *   – luyện tập, bài kiểm tra: hợp theo ID;
 *   – hồ sơ, cài đặt: bản sửa sau cùng (updatedAt) thắng, trùng thời điểm thì so sánh nội dung (cố định);
 *     updatedAt là thời điểm LOGIC (progressModel.nextTime): bản sửa sau khi đã thấy bản kia luôn lớn hơn, nên đồng hồ
 *     máy sai không làm bản cũ thắng bản mới; chỉ hai bản sửa ĐỒNG THỜI (chưa thấy nhau) mới so theo thời điểm;
 *   – bài vừa học: thời điểm mới nhất của mỗi bài, giữ 8 bài gần nhất (danh sách "gần đây" vốn có giới hạn như v1);
 *   – bài kiểm tra: hợp theo ID rồi giữ 30 bài mới nhất (cùng giới hạn với khi lưu – GĐ 2: hết mâu thuẫn 30 ↔ 61);
 *   – thế hệ (gen, tăng khi "Xoá toàn bộ tiến độ"): bên có gen lớn hơn thắng TOÀN BỘ – dữ liệu trước lần xoá
 *     (cloud, máy khác, tab khác) bị bỏ, không thể quay lại. Cùng gen → gộp như trên;
 *   – chủ dữ liệu (owner): hai chủ khác nhau → ném OwnerMismatchError (không bao giờ trộn hai tài khoản);
 *   – đồng hồ logic (clock): lớn nhất; trường lạ: lấy theo thứ tự cố định (pickStable).
 * Gộp dữ liệu khách vào tài khoản chỉ qua mergeGuestIntoAccount(…, { confirmed: true }).
 */
import {
  SECTION_KEYS, LEGACY_ACCESS, COMPLETION_SOURCES, RECENT_LIMIT,
  normalizeProgress, normalizeLesson, combineOwner, canonicalTests, extraKeys,
} from './progressModel.js';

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

/** Trường lạ (phiên bản mới hơn ghi): giữ ở bản gộp, hai bên khác nhau thì chọn theo thứ tự cố định. */
function mergeExtras(out, sides) {
  for (const side of sides) {
    for (const k of extraKeys(side)) out[k] = Object.hasOwn(out, k) ? pickStable(out[k], side[k]) : structuredClone(side[k]);
  }
}

export function mergeProgress(rawA, rawB) {
  const a = normalizeProgress(rawA);
  const b = normalizeProgress(rawB);
  const owner = combineOwner(a.owner, b.owner); // hai chủ khác nhau → ném lỗi, không gộp
  const clock = Math.max(a.clock, b.clock);
  if (a.gen !== b.gen) {
    // Thế hệ khác nhau: bên mới hơn (sau lần "Xoá toàn bộ tiến độ") thắng toàn bộ – dữ liệu cũ không quay lại.
    const w = a.gen > b.gen ? a : b;
    const out = mergeSameGen(w, normalizeProgress({ gen: w.gen }));
    return { ...out, owner, clock: Math.max(out.clock, clock) };
  }
  const out = mergeSameGen(a, b);
  return { ...out, owner, clock: Math.max(out.clock, clock) };
}

function mergeSameGen(a, b) {
  const out = normalizeProgress({});
  out.gen = a.gen;
  out.resetAt = a.resetAt == null ? b.resetAt : b.resetAt == null ? a.resetAt : Math.max(a.resetAt, b.resetAt);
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
  // bài kiểm tra: hợp theo ID, mới nhất trước, giữ 30 bài (cùng giới hạn với saveTestResult → gộp lặp lại không dao động)
  out.tests = canonicalTests(mergeById(a.tests, b.tests, () => 0));
  out.orphans = mergePlain(a.orphans, b.orphans);
  mergeExtras(out, [a, b]);
  return out;
}

/**
 * Gộp tiến độ khách vào tài khoản – CHỈ khi người dùng đã xác nhận ({ confirmed: true }).
 * Hợp nhất có kiểm soát:
 *   – dữ liệu học của khách (bài, lượt thử, luyện tập, kiểm tra) được HỢP vào tài khoản (không ghi đè, không mất, gộp lại
 *     nhiều lần không nhân đôi vì hợp theo ID);
 *   – bản sao của khách được gắn chủ = tài khoản và thế hệ = thế hệ hiện tại của tài khoản (dữ liệu khách không bị coi là
 *     "trước lần xoá" của tài khoản, và cũng không xoá được dữ liệu tài khoản);
 *   – tên hiển thị, cài đặt: tài khoản đã có thì GIỮ của tài khoản; tài khoản chưa đặt thì lấy của khách;
 *   – dữ liệu khách gốc (v2:guest) không bị đổi – hàm thuần, chỉ trả về bản gộp.
 */
export function mergeGuestIntoAccount(account, guest, { confirmed } = {}) {
  const acc = normalizeProgress(account);
  if (confirmed !== true) return { merged: false, progress: acc };
  const g = normalizeProgress(guest);
  g.owner = acc.owner;
  g.gen = acc.gen;
  g.resetAt = acc.resetAt;
  if (acc.profile.nickname.trim() !== '' || acc.profile.updatedAt > 0) g.profile = { nickname: '', updatedAt: 0 };
  if (acc.settings.updatedAt > 0) g.settings = { largeText: false, reduceMotion: false, updatedAt: 0 };
  const merged = mergeProgress(acc, g);
  // hồ sơ/cài đặt: tài khoản đã có → giữ nguyên của tài khoản (kể cả khi trùng thời điểm với bản rỗng)
  if (acc.profile.nickname.trim() !== '' || acc.profile.updatedAt > 0) merged.profile = { ...acc.profile };
  if (acc.settings.updatedAt > 0) merged.settings = { ...acc.settings };
  return { merged: true, progress: merged };
}
