// KIỂM TRA TRÊN FIREBASE THẬT (Authentication + Firestore + Security Rules) – chạy tay: npm run check:firebase
//
// Đọc cấu hình từ .env.local (VITE_FIREBASE_*). Tạo 2 tài khoản THỬ ẩn danh (mk-test-…@example.com – tên miền dành cho
// thử nghiệm, không có hộp thư thật), chạy các kịch bản, rồi XOÁ toàn bộ dữ liệu Firestore và tài khoản thử đã tạo.
// Không đụng tới tài khoản hay dữ liệu nào khác. Dùng đúng bộ máy đồng bộ của website (syncEngine + firestoreRemote).
//
// Thiếu cơ sở dữ liệu Firestore hoặc chưa dán firestore.rules → phần Firestore báo THẤT BẠI kèm mã lỗi (phần Auth vẫn chạy).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { initializeApp, deleteApp } from 'firebase/app';
import * as authMod from 'firebase/auth';
import * as fsMod from 'firebase/firestore';
import { createFirestoreRemote } from '../src/services/firebase/firestoreRemote.js';
import { createSyncEngine } from '../src/services/sync/syncEngine.js';
import { createAccountStore } from '../src/services/accountStore.js';
import { GROUPS } from '../src/domain/cloudDocs.js';
import { nextTime, withClock, normalizeProgress } from '../src/domain/progressModel.js';
import { reconcileAll } from '../src/domain/progression.js';
import * as act from '../src/domain/legacyActions.js';
import { recordGameSession, gameSessions } from '../src/domain/games.js';
import * as seq from '../src/domain/sequence.js';
import { LESSON_SPECS, LESSON_ORDER } from '../src/services/lessonSpecs.js';
import { authErrorMessage } from '../src/services/firebase/authErrors.js';
import { deleteAccount } from '../src/services/accountDeletion.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = {};
try {
  for (const line of readFileSync(path.join(root, '.env.local'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*(VITE_FIREBASE_[A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m) env[m[1]] = m[2];
  }
} catch { /* không có .env.local */ }
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY, authDomain: env.VITE_FIREBASE_AUTH_DOMAIN, projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET, messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID, appId: env.VITE_FIREBASE_APP_ID,
};
if (!config.apiKey || !config.projectId) { console.error('Thiếu cấu hình: tạo .env.local theo mẫu .env.example'); process.exit(2); }

const results = [];
const record = (id, name, ok, detail = '') => { results.push({ id, name, ok, detail }); console.log(`${ok === null ? '–' : ok ? '✔' : '✖'} ${id} ${name}${detail ? ` — ${detail}` : ''}`); };
const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
/** Giống Web Storage (có length / key(i)) – cho bước xoá tài khoản. */
const memStorage = () => { const m = new Map(); return { get length() { return m.size; }, key: (i) => [...m.keys()][i] ?? null, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), keys: () => [...m.keys()] }; };
const rnd = () => Math.random().toString(36).slice(2, 10);
const PASSWORD = `Mk-${rnd()}-${rnd()}`;
const emailA = `mk-test-${rnd()}@example.com`;
const emailB = `mk-test-${rnd()}@example.com`;
const apps = [];
const newApp = (name) => { const a = initializeApp(config, `${name}-${rnd()}`); apps.push(a); const auth = authMod.getAuth(a); auth.languageCode = 'vi'; return { app: a, auth, db: fsMod.getFirestore(a) }; };
const code = (e) => e?.code || e?.message || String(e);
const timeout = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error(`quá ${ms} ms: ${what}`), { code: 'timeout' })), ms))]);

const created = []; // { auth, user }
let fsReady = false;

async function device(ctx, uid) {
  const store = createAccountStore({ uid, storage: mem() });
  const remote = createFirestoreRemote({ sdk: fsMod, db: ctx.db, uid });
  const engine = createSyncEngine({
    uid, remote, store, meta: store.meta, specs: LESSON_SPECS, order: LESSON_ORDER,
    env: { setTimeout: () => 0, clearTimeout: () => {}, isOnline: () => true, lock: (_n, f) => f(), onOnline: () => () => {}, onVisible: () => () => {} },
  });
  const doAct = (fn) => {
    const p = store.read() ?? normalizeProgress({ owner: store.owner });
    const t = nextTime(p, Date.now());
    store.write(reconcileAll(withClock(p, fn(p, t), t), LESSON_SPECS, LESSON_ORDER, t));
    engine.notifyLocalChange();
  };
  return { store, engine, act: doAct, sync: () => timeout(engine.syncNow('check'), 30000, 'đồng bộ') };
}

function learnAll(p, id, t) {
  const spec = LESSON_SPECS.get(id);
  let q = p;
  const conf = (k) => { q = seq.confirmSection(q, id, k, spec, LESSON_ORDER, t).progress; };
  const ans = (qid) => { q = seq.recordAttempt(q, id, qid, { id: `a-${rnd()}`, correct: true, at: t }, spec, LESSON_ORDER).progress; };
  conf('objectives');
  if (spec.warmUpIds.length) spec.warmUpIds.forEach(ans); else conf('warmUp');
  for (let i = 0; i < spec.discoverySteps; i++) q = seq.markDiscoveryStepSeen(q, id, i, spec, LESSON_ORDER, t).progress;
  conf('discovery'); conf('theory'); conf('examples');
  [...spec.practiceIds, ...spec.applicationIds].forEach(ans);
  conf('textbook');
  return q;
}

async function wipeUserData(db, uid) {
  for (const g of GROUPS) {
    const snap = await fsMod.getDocs(fsMod.collection(db, 'users', uid, g));
    for (const d of snap.docs) await fsMod.deleteDoc(d.ref);
  }
  await fsMod.deleteDoc(fsMod.doc(db, 'users', uid));
}

try {
  /* ---------------- Authentication ---------------- */
  const A1 = newApp('thiet-bi-a');
  let userA = null;
  try {
    const c = await authMod.createUserWithEmailAndPassword(A1.auth, emailA, PASSWORD);
    userA = c.user; created.push({ auth: A1.auth, user: userA, ctx: A1 });
    record('AU1', 'Đăng ký tài khoản mới', true, `uid ${userA.uid.slice(0, 6)}…`);
  } catch (e) { record('AU1', 'Đăng ký tài khoản mới', false, code(e)); throw e; }

  const X = newApp('thiet-bi-x');
  try { await authMod.createUserWithEmailAndPassword(X.auth, emailA, PASSWORD); record('AU2', 'Email đã tồn tại bị từ chối', false, 'lại tạo được'); } catch (e) {
    record('AU2', 'Email đã tồn tại bị từ chối', e.code === 'auth/email-already-in-use', `${e.code} → "${authErrorMessage(e)}"`);
  }
  try { await authMod.signInWithEmailAndPassword(X.auth, emailA, 'sai-mat-khau-123'); record('AU3', 'Đăng nhập sai mật khẩu bị từ chối', false); } catch (e) {
    record('AU3', 'Đăng nhập sai mật khẩu bị từ chối', ['auth/invalid-credential', 'auth/wrong-password', 'auth/invalid-login-credentials'].includes(e.code), `${e.code} → "${authErrorMessage(e)}"`);
  }
  const A2 = newApp('thiet-bi-a2');
  try {
    const c = await authMod.signInWithEmailAndPassword(A2.auth, emailA, PASSWORD);
    record('AU4', 'Đăng nhập đúng (thiết bị thứ hai, cùng tài khoản)', c.user.uid === userA.uid);
  } catch (e) { record('AU4', 'Đăng nhập đúng (thiết bị thứ hai, cùng tài khoản)', false, code(e)); }
  try {
    await authMod.signOut(X.auth);
    const c = await authMod.signInWithEmailAndPassword(X.auth, emailA, PASSWORD);
    await authMod.signOut(X.auth);
    record('AU5', 'Đăng xuất rồi đăng nhập lại', X.auth.currentUser === null && c.user.uid === userA.uid);
  } catch (e) { record('AU5', 'Đăng xuất rồi đăng nhập lại', false, code(e)); }
  try {
    await authMod.sendPasswordResetEmail(X.auth, emailA);
    record('AU6', 'Gửi thư đặt lại mật khẩu (Firebase nhận yêu cầu)', true, 'thư tới hộp thư @example.com không tồn tại – chỉ xác nhận máy chủ nhận');
  } catch (e) { record('AU6', 'Gửi thư đặt lại mật khẩu', false, code(e)); }

  const B1 = newApp('tai-khoan-b');
  let userB = null;
  try { userB = (await authMod.createUserWithEmailAndPassword(B1.auth, emailB, PASSWORD)).user; created.push({ auth: B1.auth, user: userB, ctx: B1 }); } catch (e) { record('AU7', 'Tạo tài khoản thứ hai', false, code(e)); }

  /* ---------------- Firestore + Security Rules ---------------- */
  const devA = await device(A1, userA.uid);
  const devB = await device(A2, userA.uid);
  devA.act((p, t) => learnAll(p, 'bai-1', t));
  devA.act((p, t) => act.recordPracticeSession(p, [{ lessonId: 'bai-1', correct: true }], { id: `ps-${rnd()}`, at: t }));
  devA.act((p, t) => act.setNickname(p, 'Bạn Thử', t));
  devA.act((p, t) => act.setAvatar(p, 'meo', t));
  devA.act((p, t) => recordGameSession(p, { gameId: 'duong-dua', level: 1, score: 150, stars: 3, correct: 10, total: 10, durationSec: 30, completed: true }, { id: `gm-${rnd()}`, at: t }));
  const sA = await devA.sync().catch((e) => ({ state: 'error', error: { code: code(e) } }));
  fsReady = sA.state === 'synced';
  record('FS1', 'Thiết bị A lưu tiến độ lên Firestore', fsReady, fsReady ? `đã ghi ${sA.lastResult?.pushed} tài liệu` : `${sA.state}: ${sA.error?.code} ${sA.error?.message || ''}`);
  if (fsReady) {
    const sB = await devB.sync();
    const pB = devB.store.read();
    record('FS2', 'Thiết bị B (mới) đăng nhập → khôi phục tiến độ', sB.state === 'synced' && !!pB?.lessons?.['bai-1']?.completedAt && pB.profile.nickname === 'Bạn Thử');
    record('FS2b', 'Ảnh đại diện + lượt chơi trò chơi (GĐ 3) lưu và khôi phục qua Firestore thật', pB?.profile?.avatar === 'meo' && gameSessions(pB).length === 1 && gameSessions(pB)[0].stars === 3);
    devB.act((p, t) => learnAll(p, 'bai-2', t));
    devA.act((p, t) => learnAll(p, 'bai-3', t));
    await devB.sync(); await devA.sync(); await devB.sync();
    const a = devA.store.read();
    const b = devB.store.read();
    record('FS3', 'Hai thiết bị cùng học → hội tụ, không mất', ['bai-1', 'bai-2', 'bai-3'].every((id) => a.lessons[id]?.completedAt && b.lessons[id]?.completedAt));

    // Quy tắc bảo mật
    const denied = async (p) => { try { await p; return false; } catch (e) { return e.code === 'permission-denied'; } };
    if (userB) {
      record('SR1', 'Tài khoản B KHÔNG đọc được tài liệu gốc của A', await denied(fsMod.getDoc(fsMod.doc(B1.db, 'users', userA.uid))));
      record('SR2', 'Tài khoản B KHÔNG đọc được bài học của A', await denied(fsMod.getDocs(fsMod.collection(B1.db, 'users', userA.uid, 'lessons'))));
      record('SR3', 'Tài khoản B KHÔNG ghi được vào dữ liệu của A', await denied(fsMod.setDoc(fsMod.doc(B1.db, 'users', userA.uid, 'lessons', 'bai-9'), { gen: 0, rev: 99, completedAt: 1 })));
      record('SR4', 'Không liệt kê được danh sách người dùng', await denied(fsMod.getDocs(fsMod.collection(B1.db, 'users'))));
    }
    const anon = newApp('khong-dang-nhap');
    record('SR5', 'Chưa đăng nhập: không đọc được dữ liệu của ai', await denied(fsMod.getDoc(fsMod.doc(anon.db, 'users', userA.uid))));
    record('SR6', 'Không ghi được bản gốc lùi thế hệ / sai rev', await denied(fsMod.setDoc(fsMod.doc(A1.db, 'users', userA.uid), { schema: 2, gen: 0, rev: 1 })));

    // Xoá toàn bộ tiến độ
    devA.act((p, t) => act.resetProgress(p, t));
    await devA.sync();
    await devB.sync();
    const left = (await fsMod.getDocs(fsMod.collection(A1.db, 'users', userA.uid, 'lessons'))).size;
    record('FS4', 'Xoá toàn bộ tiến độ: cloud và thiết bị B đều trống, không khôi phục', left === 0 && Object.keys(devB.store.read().lessons).length === 0, `còn ${left} tài liệu bài học`);

    // Xoá tài khoản (GĐ 3): chạy ĐÚNG hàm của website (src/services/accountDeletion.js) trên Firebase thật,
    // với một tài khoản thử riêng (@example.com) – kiểm tra cả Security Rules cho phép chủ tài khoản xoá.
    const C1 = newApp('tai-khoan-xoa');
    const emailC = `mk-test-${rnd()}@example.com`;
    let userC = null;
    try { userC = (await authMod.createUserWithEmailAndPassword(C1.auth, emailC, PASSWORD)).user; created.push({ auth: C1.auth, user: userC, ctx: C1 }); } catch (e) { record('DEL1', 'Tạo tài khoản thử để xoá', false, code(e)); }
    if (userC) {
      const devC = await device(C1, userC.uid);
      devC.act((p, t) => learnAll(p, 'bai-1', t));
      devC.act((p, t) => recordGameSession(p, { gameId: 'ban-bong', level: 1, score: 80, stars: 2, correct: 8, total: 10, durationSec: 40, completed: true }, { id: `gm-${rnd()}`, at: t }));
      await devC.sync();
      const countDocs = async () => { let n = 0; for (const g of GROUPS) n += (await fsMod.getDocs(fsMod.collection(C1.db, 'users', userC.uid, g))).size; return n; };
      const before = await countDocs();
      const storage = memStorage();
      const keyAcct = `mathkids:progress:v2:acct:${userC.uid}`;
      for (const k of [keyAcct, `${keyAcct}:before-reset`, `mathkids:sync:${userC.uid}`, `mathkids:guest-import:${userC.uid}`]) storage.setItem(k, '{}');
      storage.setItem('mathkids:progress:v2:guest', 'GUEST'); storage.setItem('mathkids:progress:v1', 'V1'); storage.setItem(`mathkids:progress:v2:acct:${userA.uid}`, 'A');
      const deps = { auth: C1.auth, authMod, db: C1.db, fsMod, storage };
      let wrong = null;
      try { await deleteAccount({ password: 'sai-mat-khau-123', deps }); } catch (e) { wrong = e; }
      const afterWrong = await countDocs();
      const rootAfterWrong = (await fsMod.getDoc(fsMod.doc(C1.db, 'users', userC.uid))).exists();
      record('DEL1', 'Xoá tài khoản – sai mật khẩu: từ chối, KHÔNG xoá gì', !!wrong?.code && before > 0 && afterWrong === before && rootAfterWrong && storage.getItem(keyAcct) === '{}', `${wrong?.code} → "${authErrorMessage(wrong)}"; tài liệu: ${before} → ${afterWrong}`);
      let seen = null;
      let delErr = null;
      try {
        await deleteAccount({
          password: PASSWORD, deps, stopSync: () => devC.engine.stop?.(),
          // Ngay trước khi xoá Auth (vẫn còn đăng nhập): đọc lại Firestore bằng chính tài khoản này
          beforeDeleteUser: async () => { seen = { docs: await countDocs(), root: (await fsMod.getDoc(fsMod.doc(C1.db, 'users', userC.uid))).exists() }; },
        });
      } catch (e) { delErr = e; }
      record('DEL2', 'Xoá tài khoản – đúng mật khẩu: xoá hết tài liệu Firestore của tài khoản (Rules cho phép chủ tài khoản xoá)', !delErr && seen && seen.docs === 0 && !seen.root, delErr ? code(delErr) : `${before} tài liệu → ${seen?.docs}; tài liệu gốc còn: ${seen?.root}`);
      const left = storage.keys();
      record('DEL3', 'Xoá bản trên máy của tài khoản; giữ tiến độ khách, v1 và tài khoản khác', left.length === 3 && storage.getItem('mathkids:progress:v2:guest') === 'GUEST' && storage.getItem('mathkids:progress:v1') === 'V1' && storage.getItem(`mathkids:progress:v2:acct:${userA.uid}`) === 'A', `còn: ${left.map((k) => k.replace(userC.uid, '<uid>').replace(userA.uid, '<uidA>')).join(', ')}`);
      try {
        await authMod.signInWithEmailAndPassword(newApp('kiem-tra-da-xoa').auth, emailC, PASSWORD);
        record('DEL4', 'Tài khoản Auth đã bị xoá: không đăng nhập lại được', false, 'vẫn đăng nhập được');
      } catch (e) {
        record('DEL4', 'Tài khoản Auth đã bị xoá: không đăng nhập lại được', ['auth/user-not-found', 'auth/invalid-credential', 'auth/invalid-login-credentials'].includes(e.code), e.code);
      }
      if (!delErr) created.splice(created.findIndex((c) => c.user === userC), 1); // đã xoá – không dọn lại
    }
  }
} catch (e) {
  record('ERR', 'Lỗi không mong đợi', false, code(e));
} finally {
  /* ---------------- Dọn dẹp ---------------- */
  for (const { auth, user, ctx } of created.reverse()) {
    try { if (fsReady) await wipeUserData(ctx.db, user.uid); } catch (e) { console.log(`  (không xoá được dữ liệu Firestore của tài khoản thử: ${code(e)})`); }
    try { await authMod.deleteUser(user); console.log(`  đã xoá tài khoản thử ${user.email}`); } catch (e) { console.log(`  KHÔNG xoá được tài khoản thử ${user.email}: ${code(e)} – hãy xoá tay trong Firebase Console → Authentication`); void auth; }
  }
  for (const a of apps) { try { await deleteApp(a); } catch { /* bỏ qua */ } }
  const fail = results.filter((r) => r.ok === false).length;
  console.log(`\nKẾT QUẢ: ${results.filter((r) => r.ok).length} đạt, ${fail} không đạt / ${results.length} mục`);
  process.exit(fail ? 1 : 0);
}
