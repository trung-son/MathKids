/**
 * FIRESTORE GIẢ LẬP (trong bộ nhớ) cho kiểm thử – thay module 'firebase/firestore', không cần mạng hay Firebase thật.
 * Mô phỏng đúng những gì services/firebase/firestoreRemote.js dùng:
 *   doc, collection, query, where('>'), getDoc, getDocs, runTransaction (khoá lạc quan: tài liệu đã đọc bị đổi → chạy lại),
 *   onSnapshot (tài liệu), serverTimestamp.
 * Thêm các "tình huống":
 *   server.online = false            → mọi lệnh lỗi 'unavailable' (mất mạng)
 *   server.dropAckOnce = true        → giao dịch ĐÃ ghi trên máy chủ nhưng máy khách nhận lỗi (mất phản hồi)
 *   server.failAfterCommits = n      → sau n giao dịch thành công thì "mất mạng" (tải lại trang giữa chừng)
 *   server.beforeCommit = async fn   → chạy fn (một lần) ngay trước khi giao dịch ghi (thiết bị khác chen vào)
 * và QUY TẮC BẢO MẬT giống firestore.rules: chỉ đọc/ghi users/{uid} khi uid = tài khoản đang đăng nhập.
 */
const err = (code) => Object.assign(new Error(code), { code });
const clone = (x) => (x === undefined ? undefined : structuredClone(x));
const TS = Symbol('serverTimestamp');

export function createFakeServer() {
  return {
    docs: new Map(), // path → { data, version }
    listeners: new Set(),
    online: true,
    dropAckOnce: false,
    failAfterCommits: null,
    beforeCommit: null,
    stats: { reads: 0, writes: 0, deletes: 0, commits: 0, conflicts: 0 },
    now: 1_800_000_000_000,
    /** Đường dẫn các tài liệu dưới users/{uid} (để kiểm tra). */
    paths(uid) { return [...this.docs.keys()].filter((p) => p === `users/${uid}` || p.startsWith(`users/${uid}/`)).sort(); },
  };
}

function resolveTs(data, now) {
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const out = {};
    for (const [k, v] of Object.entries(data)) out[k] = v === TS ? { seconds: Math.floor(now / 1000) } : v;
    return out;
  }
  return data;
}

/** Bộ hàm giống 'firebase/firestore' cho MỘT máy khách đăng nhập bằng `uid` (null = chưa đăng nhập). */
export function createFakeSdk(server, uid) {
  const db = { server, uid };
  const allow = (path) => {
    if (!server.online) throw err('unavailable');
    const seg = path.split('/');
    if (seg[0] !== 'users' || !db.uid || seg[1] !== db.uid) throw err('permission-denied');
  };
  const snap = (path) => {
    const rec = server.docs.get(path);
    return { id: path.split('/').at(-1), exists: () => !!rec, data: () => clone(rec?.data) };
  };
  const notify = (paths) => {
    for (const l of server.listeners) if (paths.has(l.path)) queueMicrotask(() => l.cb(snap(l.path)));
  };

  return {
    db,
    doc: (_db, ...segs) => ({ kind: 'doc', path: segs.join('/') }),
    collection: (_db, ...segs) => ({ kind: 'col', path: segs.join('/') }),
    where: (field, op, value) => ({ field, op, value }),
    query: (col, ...cs) => ({ kind: 'query', col, cs }),
    serverTimestamp: () => TS,
    async getDoc(ref) {
      allow(ref.path);
      server.stats.reads += 1;
      return snap(ref.path);
    },
    async getDocs(q) {
      const col = q.kind === 'query' ? q.col : q;
      allow(col.path);
      const depth = col.path.split('/').length + 1;
      let list = [...server.docs.keys()].filter((p) => p.startsWith(`${col.path}/`) && p.split('/').length === depth).sort();
      for (const c of q.kind === 'query' ? q.cs : []) {
        if (c.op !== '>') throw new Error(`fake: toán tử ${c.op} chưa hỗ trợ`);
        list = list.filter((p) => typeof server.docs.get(p).data?.[c.field] === 'number' && server.docs.get(p).data[c.field] > c.value);
      }
      server.stats.reads += Math.max(1, list.length);
      const docs = list.map((p) => ({ id: p.split('/').at(-1), data: () => clone(server.docs.get(p).data) }));
      return { docs, size: docs.length, forEach: (f) => docs.forEach(f) };
    },
    async runTransaction(_db, fn) {
      for (let attempt = 0; attempt < 5; attempt++) {
        const reads = new Map();
        const ops = [];
        const tx = {
          async get(ref) {
            allow(ref.path);
            server.stats.reads += 1;
            reads.set(ref.path, server.docs.get(ref.path)?.version ?? 0);
            return snap(ref.path);
          },
          set(ref, data, opts) { ops.push({ op: 'set', path: ref.path, rawData: data, merge: !!opts?.merge }); return tx; },
          delete(ref) { ops.push({ op: 'del', path: ref.path }); return tx; },
        };
        const result = await fn(tx);
        if (server.beforeCommit) { const f = server.beforeCommit; server.beforeCommit = null; await f(); }
        if (!server.online) throw err('unavailable');
        const conflict = [...reads].some(([p, v]) => (server.docs.get(p)?.version ?? 0) !== v);
        if (conflict) { server.stats.conflicts += 1; continue; }
        for (const o of ops) allow(o.path);
        const changed = new Set();
        for (const o of ops) {
          const prev = server.docs.get(o.path);
          if (o.op === 'del') { if (prev) { server.docs.delete(o.path); server.stats.deletes += 1; changed.add(o.path); } continue; }
          const data = clone(resolveTs(o.rawData, server.now));
          server.docs.set(o.path, { data: clone(o.merge && prev ? { ...prev.data, ...data } : data), version: (prev?.version ?? 0) + 1 });
          server.stats.writes += 1;
          changed.add(o.path);
        }
        server.stats.commits += 1;
        notify(changed);
        if (server.failAfterCommits != null) {
          server.failAfterCommits -= 1;
          if (server.failAfterCommits <= 0) { server.failAfterCommits = null; server.online = false; }
        }
        if (server.dropAckOnce) { server.dropAckOnce = false; throw err('unavailable'); }
        return result;
      }
      throw err('aborted');
    },
    onSnapshot(ref, cb, onError) {
      try { allow(ref.path); } catch (e) { queueMicrotask(() => onError?.(e)); return () => {}; }
      const l = { path: ref.path, cb };
      server.listeners.add(l);
      queueMicrotask(() => cb(snap(ref.path)));
      return () => server.listeners.delete(l);
    },
  };
}

/** Bộ nhớ LocalStorage giả (dùng chung giữa các "tab" của cùng một máy). */
export function memStorage(init = {}) {
  const map = new Map(Object.entries(init));
  return {
    map,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
    key: (i) => [...map.keys()][i] ?? null,
    get length() { return map.size; },
  };
}
