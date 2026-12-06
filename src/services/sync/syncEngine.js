/**
 * BỘ MÁY ĐỒNG BỘ TIẾN ĐỘ (tài khoản ↔ cloud) – không phụ thuộc React hay Firebase (Firebase nằm sau `remote`).
 *
 * Nguyên tắc:
 *   – LƯU TRÊN MÁY TRƯỚC: mọi thao tác học ghi vào bộ nhớ đệm của tài khoản trên máy (store) ngay; cloud là bản sao để gộp.
 *   – KHÔNG GHI ĐÈ MÙ: mỗi lượt = đọc phần thay đổi trên cloud → GỘP với bản trên máy (mergeAndReconcile: hợp theo ID,
 *     thế hệ xoá, đồng hồ logic) → ghi máy → ghi lên cloud CHỈ các tài liệu khác với cloud.
 *   – GHI CÓ ĐIỀU KIỆN (compare-and-swap): giao dịch kiểm tra số phiên bản `rev` của tài liệu gốc; thiết bị khác vừa ghi
 *     trước → StaleRevError → đọc lại và gộp lại (không mất thao tác của bên nào).
 *   – CHỈ BÁO "ĐÃ ĐỒNG BỘ" khi máy chủ đã xác nhận giao dịch (commit resolve). Mất mạng → trạng thái 'offline', dữ liệu
 *     vẫn nằm trên máy, tự thử lại (online / định kỳ / khi mở lại tab).
 *   – Tải lại trang giữa chừng: dữ liệu đã ở trên máy; lượt sau đọc lại và gộp lại (phép gộp luỹ đẳng) → không mất,
 *     không nhân đôi.
 *
 * @param o.uid     mã tài khoản (Firebase UID)
 * @param o.remote  { getRoot(), pullAll(), pullSince(rev), commit({ expectedRev, root, sets, deletes }) → rev mới,
 *                    watchRoot?(onChange, onError) → huỷ } – xem services/firebase/firestoreRemote.js
 * @param o.store   { read() → tiến độ | null, write(p) → bản đã lưu (đã gộp với bản đang có), backup?(p, lý do) }
 * @param o.meta    { load() → object | null, save(object) } – thông tin đồng bộ (rev, mã băm tài liệu trên cloud…)
 * @param o.specs, o.order  thông số bài học (để đối chiếu hoàn thành phần sau khi gộp)
 * @param o.env     { now, setTimeout, clearTimeout, isOnline, lock(name, fn), onOnline(cb), onVisible(cb) } (tuỳ chọn)
 * @param o.onStatus (status) – trạng thái cho giao diện; o.onData (progress) – bản trên máy vừa được cập nhật từ cloud
 */
import { mergeAndReconcile } from '../../domain/progression.js';
import { normalizeProgress } from '../../domain/progressModel.js';
import { stableStringify, hasMeaningfulData } from '../../domain/sync.js';
import {
  encodeProgress, decodeDocs, payloadHash, remoteDocHash, pathOf, splitPath, DELETABLE,
} from '../../domain/cloudDocs.js';

export const MAX_OPS_PER_COMMIT = 400; // < 500 thao tác/giao dịch của Firestore (chừa chỗ cho tài liệu gốc)
export const FULL_PULL_EVERY_MS = 24 * 3600 * 1000; // đọc lại toàn bộ tối đa 1 lần/ngày để tự sửa thông tin cache
const MAX_PASSES = 6;
const BACKOFF_MS = [3000, 8000, 20000, 45000, 90000, 180000];

/** Thiết bị khác vừa ghi lên cloud trước (rev đã đổi) → phải đọc lại, gộp lại rồi mới ghi. */
export class StaleRevError extends Error {
  constructor(actual, expected) {
    super(`Cloud đã có phiên bản ${actual} (đang chờ ${expected})`);
    this.name = 'StaleRevError';
    this.code = 'stale-rev';
  }
}

/** Phân loại lỗi để hiển thị và chọn thời gian thử lại. */
export function classifySyncError(e, online = true) {
  const code = String(e?.code || '').replace(/^firestore\//, '');
  if (!online) return { kind: 'offline', code: 'offline' };
  // Máy vẫn có mạng nhưng không tới được máy chủ dữ liệu (mạng chặn, hoặc Firestore chưa sẵn sàng: SDK báo 'unavailable')
  if (['unavailable', 'deadline-exceeded', 'network-request-failed', 'cancelled'].includes(code)) return { kind: 'offline', code: 'server-unreachable' };
  if (code === 'permission-denied') return { kind: 'error', code: 'permission-denied' };
  if (code === 'not-found') return { kind: 'error', code: 'no-database' };
  if (code === 'unauthenticated') return { kind: 'error', code: 'unauthenticated' };
  if (code === 'resource-exhausted') return { kind: 'error', code: 'quota' };
  if (code === 'stale-rev' || code === 'aborted') return { kind: 'error', code: 'conflict' };
  if (code === 'remote-unsupported') return { kind: 'blocked', code };
  if (/failed to fetch|network|offline/i.test(String(e?.message || ''))) return { kind: 'offline', code: 'network' };
  return { kind: 'error', code: code || 'unknown' };
}

const defaultEnv = () => ({
  now: () => Date.now(),
  setTimeout: (f, ms) => globalThis.setTimeout(f, ms),
  clearTimeout: (t) => globalThis.clearTimeout(t),
  isOnline: () => globalThis.navigator?.onLine !== false,
  lock: (name, fn) => (globalThis.navigator?.locks?.request ? globalThis.navigator.locks.request(name, fn) : fn()),
  onOnline: (cb) => { globalThis.addEventListener?.('online', cb); return () => globalThis.removeEventListener?.('online', cb); },
  onVisible: (cb) => {
    const h = () => { if (globalThis.document?.visibilityState === 'visible') cb(); };
    globalThis.document?.addEventListener?.('visibilitychange', h);
    return () => globalThis.document?.removeEventListener?.('visibilitychange', h);
  },
});

const emptyMeta = (uid) => ({ uid, valid: false, gen: 0, rev: 0, hashes: {}, fullAt: 0, cleanup: false, dirty: false, lastSyncedAt: null });

export function createSyncEngine({ uid, remote, store, meta, specs, order, env: envIn = {}, onStatus = () => {}, onData = () => {}, debounceMs = 2000 }) {
  const env = { ...defaultEnv(), ...envIn };
  const owner = { kind: 'account', uid };
  let status = { state: 'idle', lastSyncedAt: null, error: null, pending: false, firstDone: false, lastResult: null };
  let running = null; // Promise của lượt đang chạy
  let again = false; // có yêu cầu đồng bộ trong lúc đang chạy → chạy thêm một lượt
  let changeSeq = 0; // tăng mỗi khi trên máy có thay đổi mới
  let timer = null;
  let failures = 0;
  let stopped = false;
  const unsubs = [];
  let firstWaiters = [];

  const readMeta = () => {
    let m = null;
    try { m = meta.load(); } catch { m = null; }
    return m && m.uid === uid ? { ...emptyMeta(uid), ...m } : emptyMeta(uid);
  };
  const writeMeta = (m) => { try { meta.save(m); } catch { /* không lưu được: lượt sau đọc toàn bộ */ } };

  function setStatus(patch) {
    status = { ...status, ...patch };
    try { onStatus({ ...status }); } catch { /* giao diện lỗi không làm hỏng đồng bộ */ }
  }

  function schedule(ms) {
    if (stopped) return;
    if (timer) env.clearTimeout(timer);
    timer = env.setTimeout(() => { timer = null; syncNow('timer'); }, ms);
  }

  /** Một lượt đồng bộ. Ném StaleRevError khi thiết bị khác vừa ghi (lượt ngoài sẽ chạy lại). */
  async function pass() {
    const seqAtStart = changeSeq;
    const stored = store.read();
    const hadLocal = stored != null; // thiết bị mới: luôn ghi bản tải về vào máy (lần mở sau không phải chờ cloud)
    const local0 = normalizeProgress(stored ?? { owner });
    let m = readMeta();
    const root = await remote.getRoot();
    const rd = root.exists ? root.data || {} : {};
    if (root.exists && typeof rd.schema === 'number' && rd.schema > 2) {
      const e = new Error('Dữ liệu trên cloud thuộc phiên bản MathKids mới hơn'); e.code = 'remote-unsupported'; throw e;
    }
    const rRev = root.exists && Number.isInteger(rd.rev) ? rd.rev : 0;
    const rGen = root.exists && Number.isInteger(rd.gen) ? rd.gen : 0;
    const full = !m.valid || m.cleanup || m.gen !== rGen || rRev < m.rev || local0.gen > rGen || env.now() - (m.fullAt || 0) > FULL_PULL_EVERY_MS;

    let docs = [];
    if (root.exists) docs = full ? await remote.pullAll() : rRev > m.rev ? await remote.pullSince(m.rev) : [];

    // Mã băm các tài liệu cùng thế hệ đang có trên cloud; tài liệu khác thế hệ (trước lần xoá) → cần xoá
    let hashes = full ? {} : { ...m.hashes };
    const stale = new Set();
    const current = [];
    for (const d of docs) {
      const path = pathOf(d.group, d.docId);
      const g = Number.isInteger(d.data?.gen) ? d.data.gen : 0;
      if (g === rGen) { current.push(d); hashes[path] = remoteDocHash(d.group, d.docId, d.data, rGen); } else { stale.add(path); delete hashes[path]; }
    }
    const remoteP = decodeDocs(rd, current, owner);

    // GỘP (không ghi đè): thế hệ lớn hơn thắng toàn bộ; cùng thế hệ → hợp theo ID / thời điểm sớm nhất / đồng hồ logic
    const merged = mergeAndReconcile(local0, remoteP, specs, order, env.now());
    if (merged.gen > local0.gen && hasMeaningfulData(local0)) {
      // Tài khoản đã được "Xoá toàn bộ tiến độ" trên thiết bị khác: dữ liệu cũ trên máy này không quay lại tài khoản,
      // nhưng vẫn được giữ MỘT bản sao trên máy (không mất hẳn).
      try { store.backup?.(local0, 'remote-reset'); } catch { /* bỏ qua */ }
    }
    let final = merged;
    let localChanged = false;
    if (!hadLocal || stableStringify(merged) !== stableStringify(local0)) {
      final = normalizeProgress(store.write(merged));
      localChanged = true;
      try { onData(final); } catch { /* bỏ qua */ }
    }

    // Kế hoạch ghi lên cloud: chỉ tài liệu khác với cloud
    const enc = encodeProgress(final);
    const genChange = !root.exists || final.gen !== rGen;
    const sets = [];
    for (const [path, payload] of enc.docs) {
      const h = payloadHash(payload, final.gen);
      if (genChange || hashes[path] !== h) sets.push({ path, payload, hash: h });
    }
    const setPaths = new Set(sets.map((s) => s.path));
    const deletes = [];
    for (const path of Object.keys(hashes)) {
      if (setPaths.has(path) || enc.docs.has(path)) continue;
      if (genChange || DELETABLE.has(splitPath(path).group)) deletes.push(path);
    }
    for (const path of stale) if (!setPaths.has(path)) deletes.push(path);
    const rootFields = { schema: 2, gen: final.gen, resetAt: final.resetAt ?? null, clock: final.clock || 0 };
    const rootNeeds = genChange || (rd.resetAt ?? null) !== rootFields.resetAt;

    let rev = rRev;
    let pushed = 0;
    if (sets.length || deletes.length || rootNeeds) {
      if (genChange) hashes = {}; // tài liệu thế hệ cũ đều đã nằm trong danh sách xoá
      const ops = [...sets.map((s) => ({ kind: 'set', ...s })), ...deletes.map((path) => ({ kind: 'del', path }))];
      if (!ops.length) ops.push(null); // chỉ cần ghi tài liệu gốc
      for (let i = 0; i < ops.length; i += MAX_OPS_PER_COMMIT) {
        const chunk = ops.slice(i, i + MAX_OPS_PER_COMMIT).filter(Boolean);
        const chunkSets = chunk.filter((o) => o.kind === 'set');
        const chunkDels = chunk.filter((o) => o.kind === 'del').map((o) => o.path);
        rev = await remote.commit({
          expectedRev: rev,
          root: rootFields,
          sets: chunkSets.map((s) => ({ path: s.path, data: { ...s.payload, gen: final.gen } })),
          deletes: chunkDels,
        });
        for (const s of chunkSets) hashes[s.path] = s.hash;
        for (const d of chunkDels) delete hashes[d];
        pushed += chunk.length;
        const more = i + MAX_OPS_PER_COMMIT < ops.length;
        // Lưu tiến độ ghi sau MỖI phần: tải lại trang giữa chừng thì lượt sau tiếp tục, không ghi lại từ đầu.
        // Đổi thế hệ mà chưa xoá xong tài liệu cũ → lượt sau đọc toàn bộ để xoá nốt (cleanup).
        writeMeta({ ...m, uid, valid: true, gen: final.gen, rev, hashes, fullAt: full ? env.now() : m.fullAt, cleanup: genChange && more, dirty: true });
      }
    }
    const dirty = changeSeq !== seqAtStart;
    m = { ...m, uid, valid: true, gen: final.gen, rev, hashes, fullAt: full ? env.now() : m.fullAt, cleanup: false, dirty, lastSyncedAt: env.now() };
    writeMeta(m);
    return { pulled: current.length, pushed, localChanged, full, rev, dirty };
  }

  async function runOnce() {
    let lastErr = null;
    for (let i = 0; i < MAX_PASSES; i++) {
      try {
        return await pass();
      } catch (e) {
        if (e?.code !== 'stale-rev') throw e;
        lastErr = e; // thiết bị khác vừa ghi: đọc lại, gộp lại
      }
    }
    throw lastErr;
  }

  function resolveFirst(result) {
    const ws = firstWaiters;
    firstWaiters = [];
    for (const w of ws) w(result);
  }

  /** Đồng bộ ngay (nếu đang chạy: chạy thêm một lượt khi xong). Không bao giờ ném lỗi – kết quả nằm trong status. */
  function syncNow(reason = 'manual') {
    if (stopped) return Promise.resolve({ ...status });
    if (running) { again = true; return running; }
    if (timer) { env.clearTimeout(timer); timer = null; }
    setStatus({ state: 'syncing', reason });
    running = (async () => {
      await null; // luôn bất đồng bộ: `running` được gán xong trước khi khối finally đặt lại null
      try {
        if (!env.isOnline()) { const e = new Error('offline'); e.code = 'unavailable'; throw e; }
        const result = await env.lock(`mathkids-sync:${uid}`, () => runOnce());
        failures = 0;
        const pending = changeSeq > 0 && result.dirty;
        setStatus({ state: pending ? 'pending' : 'synced', lastSyncedAt: env.now(), error: null, pending, firstDone: true, lastResult: result });
        resolveFirst({ ok: true, result });
        if (pending) schedule(debounceMs);
      } catch (e) {
        const c = classifySyncError(e, env.isOnline());
        failures += 1;
        const m = readMeta();
        setStatus({ state: c.kind, error: { code: c.code, message: String(e?.message || e) }, pending: !!m.dirty || changeSeq > 0, firstDone: true });
        resolveFirst({ ok: false, error: c });
        if (c.kind !== 'blocked') {
          const base = BACKOFF_MS[Math.min(failures - 1, BACKOFF_MS.length - 1)];
          schedule(c.code === 'permission-denied' || c.code === 'no-database' ? Math.max(base, 60000) : base);
        }
      } finally {
        running = null;
      }
      if (again && !stopped) { again = false; return syncNow('again'); }
      return { ...status };
    })();
    return running;
  }

  return {
    get status() { return { ...status }; },
    /** Bắt đầu: đồng bộ lần đầu, nghe thay đổi trên cloud (thiết bị khác), có mạng trở lại, mở lại tab. */
    start() {
      stopped = false;
      const m = readMeta();
      if (m.dirty) setStatus({ pending: true });
      if (remote.watchRoot) {
        try {
          unsubs.push(remote.watchRoot((rootData) => {
            const cur = readMeta();
            if (!rootData) return;
            if (rootData.rev !== cur.rev || rootData.gen !== cur.gen) syncNow('remote');
          }, () => { /* lỗi kênh nghe: các lượt định kỳ vẫn chạy */ }));
        } catch { /* bỏ qua */ }
      }
      unsubs.push(env.onOnline(() => syncNow('online')));
      unsubs.push(env.onVisible(() => syncNow('visible')));
      return syncNow('start');
    },
    stop() {
      stopped = true;
      if (timer) env.clearTimeout(timer);
      timer = null;
      for (const u of unsubs.splice(0)) { try { u?.(); } catch { /* bỏ qua */ } }
      // Không huỷ người đang chờ lượt đầu: StrictMode (dev) dừng rồi chạy lại ngay; quá thời gian chờ thì tự kết thúc.
    },
    /** Trên máy vừa có thay đổi (đã lưu vào store) → đồng bộ sau một quãng ngắn (gom nhiều thao tác). */
    notifyLocalChange() {
      changeSeq += 1;
      const m = readMeta();
      if (!m.dirty) writeMeta({ ...m, dirty: true });
      if (status.state !== 'syncing') setStatus({ state: status.state === 'offline' || status.state === 'error' ? status.state : 'pending', pending: true });
      schedule(debounceMs);
    },
    syncNow,
    /** Chờ lượt đồng bộ đầu tiên xong (hoặc hết thời gian chờ) – dùng khi thiết bị mới chưa có bản trên máy. */
    waitFirstSync(timeoutMs = 15000) {
      if (status.firstDone) return Promise.resolve({ ok: status.state === 'synced' || status.state === 'pending' });
      return new Promise((resolve) => {
        const t = env.setTimeout(() => resolve({ ok: false, error: { kind: 'timeout', code: 'timeout' } }), timeoutMs);
        firstWaiters.push((r) => { env.clearTimeout(t); resolve(r); });
      });
    },
    /** Đồng bộ ngay và cho biết còn thay đổi chưa lên cloud không (dùng trước khi đăng xuất). */
    async flush(timeoutMs = 10000) {
      const done = syncNow('flush');
      const timeout = new Promise((r) => env.setTimeout(() => r(null), timeoutMs));
      await Promise.race([done, timeout]);
      const m = readMeta();
      return { ok: status.state === 'synced' && !m.dirty, pending: !!m.dirty || status.state !== 'synced', status: { ...status } };
    },
  };
}
