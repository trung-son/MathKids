/**
 * ĐỒNG BỘ TIẾN ĐỘ VỚI CLOUD – hàm thuần (GĐ 1 kế hoạch tài khoản: website CHƯA dùng).
 * Không phụ thuộc React, LocalStorage hay Firebase. Không đổi cấu trúc v1/v2: chỉ dùng lại
 * normalizeProgress (progressModel.js), mergeProgress (merge.js) và mergeAndReconcile (progression.js).
 *
 *   – planSync(local, remote, opts)  so bản trên máy (cache tài khoản) với bản trên cloud → bản gộp,
 *                                    có cần ghi lên cloud / cập nhật máy hay không.
 *   – hasMeaningfulData(p)           có dữ liệu học thật không (để quyết định có hỏi gộp dữ liệu khách).
 *   – guestSummary(p, order?)        tóm tắt để hiển thị trong hộp thoại hỏi gộp.
 *   – estimateSize(p, opts)          ƯỚC LƯỢNG dung lượng – KHÔNG thay thế việc kiểm tra giới hạn thật của Firestore.
 *
 * planSync KHÔNG gộp dữ liệu khách: dữ liệu khách chỉ vào tài khoản qua mergeGuestIntoAccount(…, { confirmed: true }).
 * Vì mergeProgress giao hoán, kết hợp, luỹ đẳng: hai thiết bị đồng bộ theo bất kỳ thứ tự nào, lặp lại bao nhiêu lần
 * cũng hội tụ về cùng một kết quả, không mất và không đếm trùng lượt thử.
 */
import { SCHEMA_VERSION, SECTION_KEYS, createEmptyProgress, normalizeProgress, practiceTotals, sameOwner } from './progressModel.js';
import { gameSessions } from './games.js';
import { mergeProgress } from './merge.js';
import { mergeAndReconcile } from './progression.js';

const isObj = (x) => x != null && typeof x === 'object' && !Array.isArray(x);

/** Giới hạn kích thước một tài liệu Firestore theo tài liệu công bố (1 MiB). Chỉ dùng để so sánh ước lượng. */
export const FIRESTORE_DOC_LIMIT = 1_048_576;

/* ---------------- So sánh ---------------- */

/** JSON với khoá được sắp xếp: hai bản cùng nội dung cho cùng chuỗi, bất kể thứ tự khoá. */
export function stableStringify(x) {
  if (Array.isArray(x)) return `[${x.map((v) => (v === undefined ? 'null' : stableStringify(v))).join(',')}]`;
  if (isObj(x)) {
    const keys = Object.keys(x).filter((k) => x[k] !== undefined).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(x[k])}`).join(',')}}`;
  }
  return JSON.stringify(x) ?? 'null';
}

/** Dạng chuẩn của một bản v2 (khử trùng ID, sắp xếp) – đúng như merge.js tạo ra. */
const canonical = (p) => mergeProgress(p, createEmptyProgress());

/**
 * Phân loại một bản tiến độ thô (từ cache trên máy hoặc tài liệu cloud):
 *   'missing'     – chưa có (null/undefined)
 *   'ok'          – đối tượng có schemaVersion 2 (trường hỏng bên trong được normalizeProgress bỏ qua)
 *   'unsupported' – schemaVersion lớn hơn 2 (bản mới hơn website này): không được ghi đè
 *   'invalid'     – không phải đối tượng v2
 * Chuỗi JSON cũng được chấp nhận (cache LocalStorage).
 */
export function classifyRaw(raw) {
  if (raw == null) return { status: 'missing', data: null };
  let data = raw;
  if (typeof raw === 'string') {
    try { data = JSON.parse(raw); } catch { return { status: 'invalid', data: null }; }
  }
  if (!isObj(data)) return { status: 'invalid', data: null };
  if (typeof data.schemaVersion === 'number' && data.schemaVersion > SCHEMA_VERSION) return { status: 'unsupported', data: null };
  if (data.schemaVersion !== SCHEMA_VERSION) return { status: 'invalid', data: null };
  return { status: 'ok', data };
}

/* ---------------- Đồng bộ ---------------- */

/**
 * Lập kế hoạch đồng bộ giữa bản trên máy (cache tài khoản) và bản trên cloud. Không ném lỗi.
 * @param local  bản trên máy (đối tượng v2, chuỗi JSON, null)
 * @param remote tài liệu cloud (đối tượng v2, null nếu chưa có)
 * @param opts   { specs, order, now } – có đủ thì đối chiếu lại sau khi gộp (mergeAndReconcile, như ProgressContext);
 *               thiếu thì chỉ gộp (mergeProgress).
 * @returns {{
 *   status: 'ok' | 'blocked',
 *   reason: null | 'remote-invalid' | 'remote-unsupported' | 'local-unsupported' | 'owner-mismatch',
 *   localStatus, remoteStatus,
 *   merged,        // bản tiến độ nên dùng (khi blocked: bản trên máy đã chuẩn hoá – không mất gì)
 *   pushNeeded,    // cần ghi `merged` lên cloud
 *   localChanged,  // `merged` khác bản trên máy → cần cập nhật máy
 * }}
 * Quy tắc an toàn:
 *   – cloud hỏng hoặc thuộc phiên bản mới hơn → 'blocked': không ghi lên cloud, không đổi máy (giữ để kiểm tra).
 *   – máy thuộc phiên bản mới hơn → 'blocked'.
 *   – máy hỏng ('invalid') → coi như rỗng; localChanged cho biết cần thay. Nơi gọi phải giữ lại bản hỏng
 *     trước khi ghi (như storage.js làm với v2:guest).
 *   – cloud chưa có → chỉ ghi khi bản gộp khác bản rỗng (không tạo tài liệu rỗng).
 *   – GĐ 2: hai bản thuộc hai chủ khác nhau (vd. hai tài khoản) → 'blocked' (owner-mismatch): không gộp, không ghi.
 *     Bản chưa gắn chủ (owner null, dữ liệu cũ) đi được với mọi chủ.
 */
export function planSync(local, remote, opts = {}) {
  const L = classifyRaw(local);
  const R = classifyRaw(remote);
  const localP = canonical(normalizeProgress(L.status === 'ok' ? L.data : null));

  const blocked = (reason) => ({
    status: 'blocked', reason, localStatus: L.status, remoteStatus: R.status,
    merged: localP, pushNeeded: false, localChanged: false,
  });
  if (L.status === 'unsupported') return blocked('local-unsupported');
  if (R.status === 'unsupported') return blocked('remote-unsupported');
  if (R.status === 'invalid') return blocked('remote-invalid');

  const remoteP = canonical(normalizeProgress(R.status === 'ok' ? R.data : null));
  if (localP.owner && remoteP.owner && !sameOwner(localP.owner, remoteP.owner)) return blocked('owner-mismatch');
  const { specs, order, now } = opts;
  // mergeProgress trả về dạng chuẩn; reconcileAll chỉ thêm doneAt/completedAt, không đổi thứ tự mảng
  // → so sánh bằng stableStringify (không phụ thuộc thứ tự khoá) là đủ, không cần chuẩn hoá lại.
  const merged = specs && order && typeof now === 'number'
    ? mergeAndReconcile(localP, remoteP, specs, order, now)
    : mergeProgress(localP, remoteP);

  const m = stableStringify(merged);
  // Cloud chưa có: remoteP là bản rỗng → chỉ ghi khi bản gộp khác rỗng (không tạo tài liệu rỗng).
  const pushNeeded = m !== stableStringify(remoteP);
  // Máy hỏng: luôn báo cần thay (để nơi gọi giữ bản hỏng rồi ghi bản mới).
  const localChanged = L.status === 'invalid' || m !== stableStringify(localP);

  return { status: 'ok', reason: null, localStatus: L.status, remoteStatus: R.status, merged, pushNeeded, localChanged };
}

/* ---------------- Dữ liệu khách ---------------- */

const lessonHasActivity = (L) => !!L && (
  L.completedAt != null
  || L.markedAt != null
  || L.textbookOpenedAt != null
  || SECTION_KEYS.some((k) => L.sections?.[k]?.doneAt != null || L.seen?.[k] != null)
  || Object.values(L.answers || {}).some((e) => isObj(e?.attempts) && Object.keys(e.attempts).length > 0)
  || (L.discoverySeen || []).length > 0
  || (L.examplesDone || []).length > 0
);

/**
 * Có dữ liệu HỌC thật không: hoạt động trong bài, luyện tập, kiểm tra, hoặc dữ liệu v1 không khớp nội dung (orphans –
 * vẫn là dữ liệu của người học, nên hỏi thay vì bỏ qua). Chỉ tên hiển thị, cài đặt, danh sách bài vừa mở → KHÔNG tính.
 */
export function hasMeaningfulData(raw) {
  const p = normalizeProgress(raw);
  return Object.values(p.lessons).some(lessonHasActivity)
    || p.practiceSessions.length > 0
    || p.tests.length > 0
    || p.orphans != null;
}

/**
 * Tóm tắt một bản tiến độ (dùng cho hộp thoại hỏi gộp dữ liệu khách). Không ném lỗi.
 * order (tuỳ chọn): chỉ đếm các bài có trong chương trình hiện tại.
 */
export function guestSummary(raw, order = null) {
  const p = normalizeProgress(raw);
  const ids = Object.keys(p.lessons).filter((id) => !order || order.includes(id));
  let completedLessons = 0, inProgressLessons = 0, answeredQuestions = 0, attempts = 0;
  for (const id of ids) {
    const L = p.lessons[id];
    if (L.completedAt != null) completedLessons++;
    else if (lessonHasActivity(L)) inProgressLessons++;
    for (const e of Object.values(L.answers)) {
      const n = Object.keys(e.attempts).length;
      if (n) { answeredQuestions++; attempts += n; }
    }
  }
  const pr = practiceTotals(p);
  return {
    meaningful: hasMeaningfulData(p),
    completedLessons,
    inProgressLessons,
    answeredQuestions,
    attempts,
    practiceSessions: pr.sessions,
    practiceAnswered: pr.answered,
    tests: p.tests.length,
    games: gameSessions(p).length,
    hasNickname: p.profile.nickname.trim() !== '',
    hasOrphans: p.orphans != null,
  };
}

/* ---------------- Dung lượng (ƯỚC LƯỢNG) ---------------- */

const utf8Bytes = (s) => new TextEncoder().encode(s).length;

/**
 * Ước lượng theo cách tính dung lượng của Firestore (theo tài liệu công bố, CHƯA đối chiếu với Firestore thật):
 * chuỗi = số byte UTF-8 + 1; số = 8; boolean = 1; null = 1; map = tổng (tên trường + giá trị); mảng = tổng phần tử.
 * undefined bị bỏ qua (Firestore mặc định TỪ CHỐI undefined – lớp cloud phải xử lý riêng).
 */
function firestoreValueBytes(v) {
  if (v === undefined) return 0;
  if (v === null) return 1;
  if (typeof v === 'boolean') return 1;
  if (typeof v === 'number') return 8;
  if (typeof v === 'string') return utf8Bytes(v) + 1;
  if (Array.isArray(v)) return v.reduce((s, x) => s + firestoreValueBytes(x), 0);
  if (isObj(v)) {
    let s = 0;
    for (const [k, x] of Object.entries(v)) if (x !== undefined) s += utf8Bytes(k) + 1 + firestoreValueBytes(x);
    return s;
  }
  return 0;
}

/**
 * ƯỚC LƯỢNG dung lượng của một bản tiến độ v2 (đã chuẩn hoá). CHỈ để cảnh báo sớm: con số thật do Firestore quyết định
 * (tên tài liệu, trường siêu dữ liệu, chỉ mục… không tính hết ở đây) – lớp cloud vẫn phải bắt lỗi khi ghi bị từ chối.
 * @param opts { limit = FIRESTORE_DOC_LIMIT, warnRatio = 0.7, overheadBytes = 1024 } – overheadBytes: phần dự phòng cho
 *             tên tài liệu và trường siêu dữ liệu.
 * @returns {{ jsonBytes, estimatedBytes, limit, ratio, level: 'ok'|'warn'|'over', isEstimate: true, breakdown }}
 */
export function estimateSize(raw, { limit = FIRESTORE_DOC_LIMIT, warnRatio = 0.7, overheadBytes = 1024 } = {}) {
  const p = normalizeProgress(raw);
  const jsonBytes = utf8Bytes(JSON.stringify(p));
  const breakdown = {};
  for (const [k, v] of Object.entries(p)) breakdown[k] = utf8Bytes(k) + 1 + firestoreValueBytes(v);
  const estimatedBytes = Object.values(breakdown).reduce((s, x) => s + x, 0) + overheadBytes;
  const ratio = estimatedBytes / limit;
  const level = ratio >= 1 ? 'over' : ratio >= warnRatio ? 'warn' : 'ok';
  return { jsonBytes, estimatedBytes, limit, ratio, level, isEstimate: true, breakdown };
}
