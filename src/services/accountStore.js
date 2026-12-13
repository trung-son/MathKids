/**
 * BỘ NHỚ TRÊN MÁY CỦA MỘT TÀI KHOẢN (LocalStorage) – GĐ 2 tài khoản + đồng bộ.
 *
 * Mỗi tài khoản một vùng riêng, tách hẳn khỏi dữ liệu khách:
 *   mathkids:progress:v2:acct:<uid>                tiến độ v2 của tài khoản (owner = { kind: 'account', uid })
 *   mathkids:progress:v2:acct:<uid>:corrupt:<t>    bản hỏng / bản không đúng chủ được giữ lại (không xoá)
 *   mathkids:progress:v2:acct:<uid>:before-reset   bản sao dữ liệu trên máy khi tài khoản bị "Xoá toàn bộ tiến độ" ở
 *                                                  thiết bị khác (chỉ giữ bản gần nhất)
 *   mathkids:sync:<uid>                            thông tin đồng bộ (rev, mã băm tài liệu trên cloud, còn thay đổi chưa
 *                                                  lên cloud…) – không chứa dữ liệu học
 *   mathkids:auth:uid                              gợi ý tài khoản đăng nhập gần nhất trên máy (chỉ là mã, không có email)
 *                                                  → mở trang là thấy ngay tiến độ của tài khoản, không chớp dữ liệu khách
 * Không đụng tới khoá khách (v2:guest), v1, v1:backup, theme, sgk-zoom.
 *
 * Ghi = ĐỌC → GỘP → GHI: tab khác vừa ghi thì gộp với bản đó trước (không tab nào làm mất thao tác của tab kia).
 */
import { normalizeProgress, isUid, sameOwner } from '../domain/progressModel.js';
import { mergeProgress } from '../domain/merge.js';

export const ACCOUNT_PREFIX = 'mathkids:progress:v2:acct:';
export const SYNC_META_PREFIX = 'mathkids:sync:';
export const AUTH_HINT_KEY = 'mathkids:auth:uid';
export const GUEST_IMPORT_PREFIX = 'mathkids:guest-import:';

export const accountKey = (uid) => `${ACCOUNT_PREFIX}${uid}`;

const randomId = () => {
  try { if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID(); } catch { /* bỏ qua */ }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
};

const parse = (raw) => {
  if (raw == null) return { status: 'missing', data: null };
  try {
    const d = JSON.parse(raw);
    if (d == null || typeof d !== 'object' || Array.isArray(d)) return { status: 'invalid', data: null };
    if (typeof d.schemaVersion === 'number' && d.schemaVersion > 2) return { status: 'unsupported', data: null };
    if (d.schemaVersion !== 2) return { status: 'invalid', data: null };
    return { status: 'ok', data: d };
  } catch {
    return { status: 'invalid', data: null };
  }
};

/**
 * @param {object} o
 * @param {string} o.uid
 * @param {Storage} [o.storage]  mặc định window.localStorage
 * @param {() => number} [o.now]
 */
export function createAccountStore({ uid, storage, now = () => Date.now() }) {
  if (!isUid(uid)) throw new Error('createAccountStore: uid không hợp lệ');
  const owner = { kind: 'account', uid };
  const key = accountKey(uid);
  const metaKey = `${SYNC_META_PREFIX}${uid}`;
  const store = () => storage ?? globalThis.window?.localStorage;
  const get = (k) => store().getItem(k);
  const set = (k, v) => store().setItem(k, v);
  let lastRaw; // chuỗi lần cuối đọc/ghi – khác chuỗi đang lưu nghĩa là tab khác vừa ghi

  const own = (p) => ({ ...normalizeProgress(p), owner });

  /** Giữ lại bản không dùng được (hỏng / sai chủ / phiên bản mới hơn) trước khi ghi đè – không bao giờ xoá. */
  function quarantine(raw) {
    try { set(`${key}:corrupt:${now()}`, raw); return true; } catch { return false; }
  }

  /** Đọc bản trên máy. null = chưa có. Bản hỏng / sai chủ được giữ riêng rồi coi như chưa có. */
  function read() {
    let raw;
    try { raw = get(key); } catch { return null; }
    const r = parse(raw);
    if (r.status === 'missing') return null;
    if (r.status === 'unsupported') { const e = new Error('Bản trên máy thuộc phiên bản MathKids mới hơn'); e.code = 'local-unsupported'; throw e; }
    if (r.status === 'invalid') { if (quarantine(raw)) { try { store().removeItem(key); } catch { /* bỏ qua */ } } return null; }
    const p = normalizeProgress(r.data);
    if (p.owner && !sameOwner(p.owner, owner)) {
      // Không bao giờ để dữ liệu tài khoản khác hiện trong tài khoản này
      if (quarantine(raw)) { try { store().removeItem(key); } catch { /* bỏ qua */ } }
      return null;
    }
    lastRaw = raw;
    return own(p);
  }

  /** Ghi (đọc → gộp → ghi). Trả về bản đã lưu (có thể chứa thêm thay đổi của tab khác). Lỗi → ném. */
  function write(progress) {
    let next = own(progress);
    const cur = get(key);
    if (cur != null && cur !== lastRaw) {
      const r = parse(cur);
      if (r.status === 'ok') {
        const stored = normalizeProgress(r.data);
        if (!stored.owner || sameOwner(stored.owner, owner)) next = own(mergeProgress({ ...stored, owner }, next));
      }
    }
    const raw = JSON.stringify(next);
    if (raw !== cur) set(key, raw);
    lastRaw = raw;
    return next;
  }

  return {
    uid,
    owner,
    storageKey: key,
    newId: randomId,
    read,
    write,
    /** Cho ProgressProvider: đọc bản trên máy (đồng bộ). Thiết bị mới → status 'empty' (Provider chờ lượt đồng bộ đầu). */
    load() {
      try {
        const p = read();
        return p
          ? { progress: p, status: 'cached', readOnly: false, error: null }
          : { progress: own({}), status: 'empty', readOnly: false, error: null };
      } catch (e) {
        return { progress: own({}), status: e?.code === 'local-unsupported' ? 'local-unsupported' : 'storage-unavailable', readOnly: true, error: e };
      }
    },
    save(progress) {
      try { write(progress); return true; } catch { return false; }
    },
    saveMerged(progress) {
      try { return { ok: true, progress: write(progress) }; } catch { return { ok: false, progress }; }
    },
    backup(progress, reason) {
      try { set(`${key}:before-reset`, JSON.stringify({ reason, at: now(), progress })); } catch { /* bỏ qua */ }
    },
    meta: {
      load() {
        try { const m = JSON.parse(get(metaKey)); return m && typeof m === 'object' ? m : null; } catch { return null; }
      },
      save(m) { set(metaKey, JSON.stringify(m)); },
    },
  };
}

/* ---------------- Gợi ý tài khoản & quyết định nhập dữ liệu khách ---------------- */

const ls = () => globalThis.window?.localStorage;

export function readAuthHint() {
  try { const v = ls()?.getItem(AUTH_HINT_KEY); return isUid(v) ? v : null; } catch { return null; }
}
export function writeAuthHint(uid) {
  try { if (isUid(uid)) ls()?.setItem(AUTH_HINT_KEY, uid); else ls()?.removeItem(AUTH_HINT_KEY); } catch { /* bỏ qua */ }
}

/** Quyết định về dữ liệu khách của một tài khoản: null (chưa hỏi) | { choice: 'imported' | 'kept-separate', at, summary } */
export function readGuestImport(uid) {
  try { const v = JSON.parse(ls()?.getItem(`${GUEST_IMPORT_PREFIX}${uid}`)); return v && typeof v === 'object' ? v : null; } catch { return null; }
}
export function writeGuestImport(uid, value) {
  try { ls()?.setItem(`${GUEST_IMPORT_PREFIX}${uid}`, JSON.stringify(value)); } catch { /* bỏ qua */ }
}

/* ---------------- Biệt danh nhập lúc đăng ký (chờ tài khoản mới sẵn sàng) ---------------- */

const PENDING_NICKNAME_KEY = 'mathkids:pending-nickname';
const ss = () => { try { return globalThis.window?.sessionStorage; } catch { return null; } };

/** Ghi tạm biệt danh vừa nhập ở trang Đăng ký (sessionStorage – mất khi đóng tab), để đặt vào tài khoản mới. */
export function setPendingNickname(name) {
  try { const v = String(name || '').trim().slice(0, 30); if (v) ss()?.setItem(PENDING_NICKNAME_KEY, v); else ss()?.removeItem(PENDING_NICKNAME_KEY); } catch { /* bỏ qua */ }
}
/** Lấy (và xoá) biệt danh đang chờ. */
export function takePendingNickname() {
  try { const v = ss()?.getItem(PENDING_NICKNAME_KEY); ss()?.removeItem(PENDING_NICKNAME_KEY); return v || ''; } catch { return ''; }
}
