/**
 * LOCAL ADAPTER – lưu tiến độ trên máy (LocalStorage), dữ liệu v2 (GĐ 2).
 *
 * Khoá:
 *   mathkids:progress:v1          – dữ liệu cũ: CHỈ ĐỌC, không bao giờ ghi/xoá
 *   mathkids:progress:v1:backup   – bản chép NGUYÊN VĂN v1, ghi đúng một lần trước khi chuyển đổi
 *   mathkids:progress:v2:guest    – tiến độ v2 của khách (khoá đang dùng)
 *   mathkids:progress:v2:guest:corrupt:<thời điểm> – bản v2 hỏng được giữ lại trước khi khôi phục từ v1
 *   mathkids:device-id            – mã ngẫu nhiên của thiết bị (không chứa thông tin cá nhân),
 *                                   dùng làm ID lượt thử v1 khi chuyển đổi
 * (mathkids:theme, mathkids:sgk-zoom do nơi khác quản lý, không đụng tới.)
 *
 * Lần mở đầu tiên sau khi cập nhật: đọc v1 → ghi sao lưu (kiểm tra đọc lại khớp nguyên văn) → chuyển đổi → ghi v2.
 * Nếu sao lưu thất bại: KHÔNG ghi v2 và không lưu gì trong phiên (chế độ chỉ đọc), v1 vẫn nguyên → lần sau thử lại.
 * Chạy lại an toàn: đã có v2 hợp lệ thì không chuyển đổi lại, không ghi đè, không nhân đôi dữ liệu.
 * Mọi thao tác bọc try/catch: trình duyệt chặn bộ nhớ thì app vẫn chạy (chỉ không lưu được).
 */
import { planMigration } from '../domain/migrate.js';
import { normalizeProgress, createEmptyProgress } from '../domain/progressModel.js';

export const V1_KEY = 'mathkids:progress:v1';
export const V1_BACKUP_KEY = 'mathkids:progress:v1:backup';
export const GUEST_KEY = 'mathkids:progress:v2:guest';
export const V2_CORRUPT_PREFIX = 'mathkids:progress:v2:guest:corrupt:';
export const DEVICE_KEY = 'mathkids:device-id';
/** Khoá mà ProgressContext theo dõi (đồng bộ giữa các tab). */
export const STORAGE_KEY = GUEST_KEY;

const defaultRandomId = () => {
  try { if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID(); } catch { /* bỏ qua */ }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
};

/**
 * @param {object} o
 * @param {Storage} [o.storage]      – mặc định window.localStorage (kiểm thử truyền bộ nhớ giả)
 * @param {Map}     o.specs          – thông số các bài (lessonSpecs.js)
 * @param {Set}     o.addedIds       – câu hỏi bổ sung (questionUpdates.js)
 * @param {() => number} [o.now]
 * @param {() => string} [o.randomId]
 */
export function createLocalAdapter({ storage, specs, addedIds, now = () => Date.now(), randomId = defaultRandomId }) {
  const store = () => storage ?? globalThis.window?.localStorage;
  const get = (k) => store().getItem(k);
  const set = (k, v) => store().setItem(k, v);

  function deviceId() {
    let id = null;
    try { id = get(DEVICE_KEY); } catch { /* bỏ qua */ }
    if (typeof id === 'string' && /^[\w-]{1,80}$/.test(id)) return id;
    id = randomId();
    try { set(DEVICE_KEY, id); } catch { /* không lưu được: vẫn dùng trong phiên */ }
    return id;
  }

  /**
   * Đọc tiến độ (và chuyển đổi v1 nếu cần).
   * Trả về { progress, status, readOnly, error, report }
   *   status: 'already-v2' | 'migrated' | 'fresh' | 'v1-invalid' | 'backup-failed' | 'save-failed' | 'storage-unavailable'
   */
  function load() {
    let v1Raw, backupRaw, v2Raw;
    try {
      v1Raw = get(V1_KEY);
      backupRaw = get(V1_BACKUP_KEY);
      v2Raw = get(GUEST_KEY);
    } catch (e) {
      return { progress: createEmptyProgress(), status: 'storage-unavailable', readOnly: true, error: e, report: null };
    }
    const t = now();

    // v2 hỏng (không đọc được) → giữ lại bản hỏng rồi khôi phục từ v1 (nếu có)
    let corruptKept = null;
    if (v2Raw != null) {
      let ok = false;
      try { const d = JSON.parse(v2Raw); ok = d != null && typeof d === 'object' && !Array.isArray(d) && d.schemaVersion === 2; } catch { ok = false; }
      if (!ok) {
        corruptKept = `${V2_CORRUPT_PREFIX}${t}`;
        try { set(corruptKept, v2Raw); } catch (e) {
          // không giữ được bản hỏng → không ghi đè, chế độ chỉ đọc
          return { progress: createEmptyProgress(), status: 'save-failed', readOnly: true, error: e, report: { corruptV2: true } };
        }
        v2Raw = null;
      }
    }

    const plan = planMigration({ v1Raw, backupRaw, v2Raw }, { specs, addedIds, now: t, sourceId: deviceId() });

    if (plan.status === 'already-v2') {
      // có thể còn thiếu bản sao lưu (vd. v2 tạo trước, v1 xuất hiện sau) → bổ sung, không ảnh hưởng v2
      if (plan.backupWrite != null) { try { set(V1_BACKUP_KEY, plan.backupWrite); } catch { /* bỏ qua: v1 vẫn nguyên */ } }
      return { progress: normalizeProgress(JSON.parse(v2Raw)), status: 'already-v2', readOnly: false, error: null, report: null };
    }

    // Sao lưu nguyên văn TRƯỚC khi ghi v2; đọc lại để chắc chắn khớp từng ký tự
    if (plan.backupWrite != null) {
      try {
        set(V1_BACKUP_KEY, plan.backupWrite);
        if (get(V1_BACKUP_KEY) !== plan.backupWrite) throw new Error('Bản sao lưu v1 đọc lại không khớp');
      } catch (e) {
        return { progress: plan.v2Write, status: 'backup-failed', readOnly: true, error: e, report: plan.report };
      }
    }
    try {
      set(GUEST_KEY, JSON.stringify(plan.v2Write));
    } catch (e) {
      return { progress: plan.v2Write, status: 'save-failed', readOnly: false, error: e, report: plan.report };
    }
    return { progress: plan.v2Write, status: plan.status, readOnly: false, error: null, report: { ...(plan.report || {}), corruptKept } };
  }

  /** Lưu tiến độ v2. Không bao giờ ghi khoá v1. */
  function save(progress) {
    try {
      set(GUEST_KEY, JSON.stringify(progress));
      return true;
    } catch {
      return false;
    }
  }

  return { load, save, deviceId, newId: randomId };
}
