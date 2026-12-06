/**
 * PHIÊN DỮ LIỆU: khách hoặc một tài khoản. App.jsx chọn phiên theo trạng thái đăng nhập và tạo lại ProgressProvider
 * bằng `key` của phiên → dữ liệu của phiên trước không bao giờ hiện trong phiên sau.
 *
 *   Phiên khách    : adapter = LocalAdapter (v2:guest), không đồng bộ.
 *   Phiên tài khoản: adapter = bộ nhớ trên máy của tài khoản (v2:acct:<uid>) + bộ máy đồng bộ với Firestore.
 *                    Thiết bị đã có bản trên máy → hiện ngay rồi đồng bộ nền; thiết bị mới → chờ lượt đồng bộ đầu (tối
 *                    đa 15 giây; mất mạng thì vẫn học được, sẽ gộp khi có mạng).
 */
import { createAccountStore } from './accountStore.js';
import { createSyncEngine } from './sync/syncEngine.js';
import { createFirestoreRemote } from './firebase/firestoreRemote.js';
import { loadAuth, loadFirestore } from './firebase/client.js';
import { LESSON_SPECS, LESSON_ORDER } from './lessonSpecs.js';

const FIRST_SYNC_WAIT_MS = 15000;

function listeners() {
  const set = new Set();
  return { add: (fn) => { set.add(fn); return () => set.delete(fn); }, emit: (x) => { for (const fn of [...set]) { try { fn(x); } catch { /* bỏ qua */ } } } };
}

/**
 * Lớp Firestore tải theo nhu cầu (module firebase/firestore chỉ tải khi đã đăng nhập).
 * Chờ Firebase Auth khôi phục xong phiên đăng nhập (tải lại trang) và kiểm tra ĐÚNG tài khoản trước khi đọc/ghi:
 * không gửi yêu cầu khi chưa có mã đăng nhập (sẽ bị từ chối), không bao giờ đọc/ghi bằng tài khoản khác.
 */
function lazyRemote(uid) {
  let p = null;
  const get = () => {
    if (!p) {
      p = (async () => {
        const { auth } = await loadAuth();
        if (typeof auth.authStateReady === 'function') await auth.authStateReady();
        if (auth.currentUser?.uid !== uid) throw Object.assign(new Error('Phiên đăng nhập không khớp tài khoản'), { code: 'unauthenticated' });
        const { db, mod } = await loadFirestore();
        return createFirestoreRemote({ sdk: mod, db, uid });
      })();
      p.catch(() => { p = null; });
    }
    return p;
  };
  return {
    getRoot: () => get().then((r) => r.getRoot()),
    pullAll: () => get().then((r) => r.pullAll()),
    pullSince: (rev) => get().then((r) => r.pullSince(rev)),
    commit: (o) => get().then((r) => r.commit(o)),
    watchRoot(onChange, onError) {
      let unsub = null;
      let cancelled = false;
      get().then((r) => { if (!cancelled) unsub = r.watchRoot(onChange, onError); }, (e) => onError?.(e));
      return () => { cancelled = true; unsub?.(); };
    },
  };
}

const IDLE = { state: 'idle', lastSyncedAt: null, error: null, pending: false, firstDone: false };

export function createGuestSession(adapter) {
  return {
    key: 'guest',
    kind: 'guest',
    uid: null,
    adapter,
    guestAdapter: adapter,
    engine: null,
    start() {},
    stop() {},
    getStatus: () => IDLE,
    subscribeStatus: () => () => {},
    subscribeData: () => () => {},
    syncNow: async () => IDLE,
    flush: async () => ({ ok: true, pending: false }),
  };
}

/** @param guestAdapter adapter của khách – CHỈ để đọc tiến độ khách khi người dùng đồng ý nhập vào tài khoản. */
export function createAccountSession(uid, { guestAdapter = null } = {}) {
  const store = createAccountStore({ uid });
  const statusL = listeners();
  const dataL = listeners();
  let status = { ...IDLE };
  const engine = createSyncEngine({
    uid,
    remote: lazyRemote(uid),
    store,
    meta: store.meta,
    specs: LESSON_SPECS,
    order: LESSON_ORDER,
    onStatus: (s) => { status = s; statusL.emit(s); },
    onData: (p) => dataL.emit(p),
  });

  const adapter = {
    storageKey: store.storageKey,
    newId: store.newId,
    read: () => { try { return store.read(); } catch { return null; } },
    save: (p) => store.save(p),
    saveMerged: (p) => store.saveMerged(p),
    load() {
      const r = store.load();
      if (r.status !== 'empty') return r;
      // Thiết bị mới: chờ lượt đồng bộ đầu tiên rồi đọc lại bản trên máy
      return engine.waitFirstSync(FIRST_SYNC_WAIT_MS).then(() => {
        const again = store.load();
        return { ...again, status: again.status === 'empty' ? 'fresh-account' : again.status };
      });
    },
  };

  let started = false;
  return {
    key: `acct:${uid}`,
    kind: 'account',
    uid,
    store,
    adapter,
    guestAdapter,
    engine,
    start() { if (!started) { started = true; engine.start(); } },
    stop() { if (started) { started = false; engine.stop(); } },
    getStatus: () => status,
    subscribeStatus: (fn) => statusL.add(fn),
    subscribeData: (fn) => dataL.add(fn),
    syncNow: () => engine.syncNow('manual'),
    flush: (ms) => engine.flush(ms),
  };
}
