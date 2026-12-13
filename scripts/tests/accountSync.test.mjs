// Kiểm thử ĐỒNG BỘ NHIỀU THIẾT BỊ (GĐ 2): bộ máy đồng bộ + lớp Firestore THẬT của dự án (firestoreRemote.js) chạy trên
// Firestore GIẢ LẬP trong bộ nhớ (fakeFirestore.mjs – giao dịch, xung đột, mất mạng, quy tắc bảo mật theo uid).
// Không cần mạng. Chạy: node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSyncEngine, MAX_OPS_PER_COMMIT } from '../../src/services/sync/syncEngine.js';
import { createFirestoreRemote } from '../../src/services/firebase/firestoreRemote.js';
import { createAccountStore, accountKey } from '../../src/services/accountStore.js';
import { createLocalAdapter, GUEST_KEY, V1_KEY, V1_BACKUP_KEY } from '../../src/services/storage.js';
import { mergeGuestIntoAccount } from '../../src/domain/merge.js';
import { nextTime, withClock, normalizeProgress, toLegacyView, summarizeAnswer } from '../../src/domain/progressModel.js';
import { reconcileAll, resumeLessonId, lessonCursor } from '../../src/domain/progression.js';
import { stableStringify } from '../../src/domain/sync.js';
import { encodeProgress } from '../../src/domain/cloudDocs.js';
import * as act from '../../src/domain/legacyActions.js';
import * as seq from '../../src/domain/sequence.js';
import { SPECS, ORDER, NOW, ADDED, sampleV1 } from './fixtures.mjs';
import { createFakeServer, createFakeSdk, memStorage } from './fakeFirestore.mjs';

const UID_A = 'uidHocSinhA01';
const UID_B = 'uidHocSinhB02';
const same = (a, b, msg) => assert.equal(stableStringify(a), stableStringify(b), msg);
const DAY = 86_400_000;

/** Một "thiết bị" (hoặc một tab) đăng nhập tài khoản `uid`: bộ nhớ trên máy + bộ máy đồng bộ + lớp Firestore của dự án. */
function device(server, uid, { storage = memStorage(), clockOffset = 0 } = {}) {
  const sdk = createFakeSdk(server, uid);
  const store = createAccountStore({ uid, storage, now: () => NOW });
  const remote = createFirestoreRemote({ sdk, db: sdk.db, uid });
  let t = NOW + clockOffset;
  const env = {
    now: () => (t += 1000), setTimeout: () => 0, clearTimeout: () => {}, isOnline: () => server.online,
    lock: (_n, fn) => fn(), onOnline: () => () => {}, onVisible: () => () => {},
  };
  const statuses = [];
  const engine = createSyncEngine({ uid, remote, store, meta: store.meta, specs: SPECS, order: ORDER, env, onStatus: (s) => statuses.push(s) });
  /** Một thao tác học như ProgressContext làm: thời điểm logic → hàm domain → đối chiếu → lưu trên máy → báo bộ máy. */
  const doAct = (fn) => {
    const p = store.read() ?? normalizeProgress({ owner: store.owner });
    const tt = nextTime(p, env.now());
    const next = withClock(p, fn(p, tt), tt);
    store.write(reconcileAll(next, SPECS, ORDER, tt));
    engine.notifyLocalChange();
  };
  return { uid, storage, store, engine, statuses, act: doAct, sdk, progress: () => store.read(), sync: () => engine.syncNow('test'), get status() { return engine.status; } };
}

let idn = 0;
const uniq = (p) => `${p}-${(idn += 1)}`;

/** Học trọn một bài theo đúng luật 8 phần (mọi lượt thử có ID riêng). */
function learnAll(p, id, t) {
  const spec = SPECS.get(id);
  let q = p;
  const conf = (k) => { q = seq.confirmSection(q, id, k, spec, ORDER, t).progress; };
  const ans = (qid, correct = true) => { q = seq.recordAttempt(q, id, qid, { id: uniq('a'), correct, at: t }, spec, ORDER).progress; };
  conf('objectives');
  if (spec.warmUpIds.length) spec.warmUpIds.forEach((x) => ans(x)); else conf('warmUp');
  for (let i = 0; i < spec.discoverySteps; i++) q = seq.markDiscoveryStepSeen(q, id, i, spec, ORDER, t).progress;
  conf('discovery'); conf('theory'); conf('examples');
  spec.practiceIds.forEach((x) => ans(x, false));
  spec.applicationIds.forEach((x) => ans(x));
  conf('textbook');
  return q;
}
const answer = (lessonId, qid, correct, id = uniq('a')) => (p, t) => seq.recordAttempt(p, lessonId, qid, { id, correct, at: t }, SPECS.get(lessonId), ORDER).progress;
const view = (p) => { const v = toLegacyView(p); return { completed: Object.keys(v.completedLessons).sort(), practice: v.practice, tests: v.tests.map((x) => x.id), name: v.profile.name, activity: v.lessonActivity }; };
const attempts = (p) => Object.values(p.lessons).reduce((s, L) => s + Object.values(L.answers).reduce((n, e) => n + Object.keys(e.attempts).length, 0), 0);

/* ================= Thiết bị mới / khôi phục tiến độ ================= */

test('ĐB1. Học trên máy A → đồng bộ → máy B (mới, chưa có dữ liệu) đăng nhập: khôi phục đúng tiến độ và vị trí học tiếp', async () => {
  const server = createFakeServer();
  const A = device(server, UID_A);
  A.act((p, t) => learnAll(p, 'bai-1', t));
  A.act((p, t) => seq.confirmSection(p, 'bai-2', 'objectives', SPECS.get('bai-2'), ORDER, t).progress);
  A.act((p, t) => act.visitLesson(p, 'bai-2', t));
  A.act((p, t) => act.recordPracticeSession(p, [{ lessonId: 'bai-1', correct: true }, { lessonId: 'bai-2', correct: false }], { id: uniq('ps'), at: t }));
  A.act((p) => act.saveTestResult(p, { id: uniq('kt'), kindId: 'theo-bai', finishedAt: NOW + 5, score: 8, total: 10, correct: 8, details: [{ q: { id: 'g1', type: 'order', answer: ['1', '2'] }, response: ['2', '1'], correct: false }] }));
  A.act((p, t) => act.setNickname(p, 'Bé Na', t));
  const st = await A.sync();
  assert.equal(st.state, 'synced');
  assert.equal(st.pending, false);
  const paths = server.paths(UID_A);
  for (const p of ['users/uidHocSinhA01', 'users/uidHocSinhA01/profile/main', 'users/uidHocSinhA01/settings/main', 'users/uidHocSinhA01/progress/main', 'users/uidHocSinhA01/lessons/bai-1', 'users/uidHocSinhA01/lessons/bai-2']) assert.ok(paths.includes(p), p);
  assert.equal(paths.filter((p) => p.includes('/practice/')).length, 1);
  assert.equal(paths.filter((p) => p.includes('/tests/')).length, 1);

  const B = device(server, UID_A); // máy B: bộ nhớ trống
  assert.equal(B.progress(), null);
  const sb = await B.sync();
  assert.equal(sb.state, 'synced');
  assert.equal(sb.lastResult.pushed, 0, 'máy mới chỉ tải về, không ghi gì lên cloud');
  same(view(B.progress()), view(A.progress()));
  same(B.progress().lessons, A.progress().lessons);
  assert.equal(resumeLessonId(B.progress(), ORDER), 'bai-2', 'học tiếp đúng bài');
  assert.deepEqual(lessonCursor(B.progress(), 'bai-2').start, lessonCursor(A.progress(), 'bai-2').start, 'đúng phần đang học');
  assert.ok(B.progress().lessons['bai-1'].completedAt);
});

test('ĐB2. Đồng bộ lặp lại khi không có gì mới: không ghi, chỉ đọc tài liệu gốc', async () => {
  const server = createFakeServer();
  const A = device(server, UID_A);
  A.act((p, t) => learnAll(p, 'bai-3', t));
  await A.sync();
  const before = { ...server.stats };
  const s = await A.sync();
  assert.equal(s.lastResult.pushed, 0);
  assert.equal(s.lastResult.pulled, 0);
  assert.equal(server.stats.writes, before.writes, 'không ghi thừa');
  assert.ok(server.stats.reads - before.reads <= 1, `chỉ đọc tài liệu gốc (đọc ${server.stats.reads - before.reads})`);
});

/* ================= Hai thiết bị cùng sửa ================= */

test('ĐB3. Hai máy cùng học (chưa thấy nhau) rồi đồng bộ → hội tụ, không mất và không đếm trùng lượt nào', async () => {
  const server = createFakeServer();
  const A = device(server, UID_A);
  const B = device(server, UID_A);
  A.act((p, t) => learnAll(p, 'bai-1', t));
  await A.sync();
  await B.sync();
  const q = SPECS.get('bai-4').practiceIds[0];
  A.act(answer('bai-4', q, false));
  A.act((p, t) => act.recordPracticeSession(p, [{ lessonId: 'bai-4', correct: true }], { id: uniq('ps'), at: t }));
  B.act(answer('bai-4', q, true));
  B.act((p, t) => learnAll(p, 'bai-5', t));
  B.act((p, t) => act.recordPracticeSession(p, [{ lessonId: 'bai-5', correct: false }], { id: uniq('ps'), at: t }));
  const nA = attempts(A.progress());
  const nB = attempts(B.progress());
  const shared = attempts(normalizeProgress({ lessons: { 'bai-1': A.progress().lessons['bai-1'] } }));
  await A.sync(); await B.sync(); await A.sync();
  same(A.progress(), B.progress(), 'hai máy giống hệt nhau');
  assert.equal(attempts(A.progress()), nA + nB - shared, 'không mất, không trùng lượt thử');
  assert.equal(toLegacyView(A.progress()).practice.sessions, 2);
  assert.deepEqual(view(A.progress()).completed, ['bai-1', 'bai-5']);
  assert.equal(summarizeAnswer(A.progress().lessons['bai-4'].answers[q]).count, 2);
  // thêm một lượt nữa: không còn gì để ghi
  assert.equal((await B.sync()).lastResult.pushed, 0);
});

test('ĐB4. Hai máy ghi lên cloud CÙNG LÚC (xung đột giao dịch) → máy ghi sau đọc lại, gộp lại; cloud có đủ cả hai', async () => {
  const server = createFakeServer();
  const A = device(server, UID_A);
  const B = device(server, UID_A);
  await A.sync(); await B.sync();
  A.act((p, t) => learnAll(p, 'bai-7', t));
  B.act((p, t) => learnAll(p, 'bai-8', t));
  server.beforeCommit = async () => { await B.sync(); }; // B chen vào ngay trước khi giao dịch của A ghi
  const s = await A.sync();
  assert.equal(s.state, 'synced');
  assert.ok(server.stats.conflicts >= 1, 'giao dịch của A bị xung đột');
  await B.sync();
  const C = device(server, UID_A);
  await C.sync();
  assert.deepEqual(view(C.progress()).completed, ['bai-7', 'bai-8']);
  same(A.progress(), B.progress());
  same(A.progress(), C.progress());
});

/* ================= Mất mạng ================= */

test('ĐB5. Mất mạng: vẫn học và lưu trên máy, báo "chưa đồng bộ" (không báo thành công); có mạng lại → tự đồng bộ', async () => {
  const server = createFakeServer();
  const A = device(server, UID_A);
  const B = device(server, UID_A);
  await A.sync();
  server.online = false;
  A.act((p, t) => learnAll(p, 'bai-10', t));
  const s1 = await A.sync();
  assert.equal(s1.state, 'offline');
  assert.equal(s1.pending, true);
  assert.ok(A.progress().lessons['bai-10'].completedAt, 'dữ liệu vẫn trên máy');
  assert.equal(A.store.meta.load().dirty, true, 'đánh dấu còn thay đổi chưa lên cloud (giữ qua tải lại trang)');
  assert.ok(!A.statuses.slice(-2).some((x) => x.state === 'synced'), 'không báo đã đồng bộ khi máy chủ chưa xác nhận');
  server.online = true;
  const s2 = await A.sync();
  assert.equal(s2.state, 'synced');
  assert.equal(s2.pending, false);
  assert.equal(A.store.meta.load().dirty, false);
  await B.sync();
  assert.ok(B.progress().lessons['bai-10'].completedAt);
});

test('ĐB6. Máy chủ đã ghi nhưng mất phản hồi xác nhận → không báo thành công; lượt sau không ghi trùng', async () => {
  const server = createFakeServer();
  const A = device(server, UID_A);
  A.act((p, t) => learnAll(p, 'bai-11', t));
  server.dropAckOnce = true;
  const s1 = await A.sync();
  assert.equal(s1.state, 'offline');
  const docsAfterFirst = server.paths(UID_A).length;
  const s2 = await A.sync();
  assert.equal(s2.state, 'synced');
  assert.equal(server.paths(UID_A).length, docsAfterFirst, 'không tạo tài liệu trùng');
  const B = device(server, UID_A);
  await B.sync();
  same(B.progress().lessons, A.progress().lessons);
  assert.equal(attempts(B.progress()), attempts(A.progress()));
});

test('ĐB7. Tải lại trang GIỮA lúc đồng bộ (dữ liệu lớn, ghi nhiều phần) → mở lại tiếp tục, cloud đủ và không trùng', async () => {
  const server = createFakeServer();
  const storage = memStorage();
  const A1 = device(server, UID_A, { storage });
  const N = MAX_OPS_PER_COMMIT + 120;
  A1.act((p, t) => { let q = p; for (let i = 0; i < N; i++) q = act.recordPracticeSession(q, [{ lessonId: 'bai-1', correct: i % 2 === 0 }], { id: `ps-lon-${i}`, at: t + i }); return q; });
  server.failAfterCommits = 1; // ghi xong phần đầu thì "đóng trang"
  const s1 = await A1.sync();
  assert.notEqual(s1.state, 'synced');
  const firstPart = server.paths(UID_A).filter((p) => p.includes('/practice/')).length;
  assert.ok(firstPart > 0 && firstPart < N, `mới ghi được một phần (${firstPart}/${N})`);
  server.online = true;
  const A2 = device(server, UID_A, { storage }); // trang mở lại: cùng bộ nhớ máy, bộ máy mới
  assert.equal(A2.store.meta.load().dirty, true);
  const s2 = await A2.sync();
  assert.equal(s2.state, 'synced');
  assert.equal(server.paths(UID_A).filter((p) => p.includes('/practice/')).length, N);
  const B = device(server, UID_A);
  await B.sync();
  assert.equal(toLegacyView(B.progress()).practice.sessions, N, 'không mất, không đếm trùng');
});

/* ================= Xoá toàn bộ tiến độ ================= */

test('ĐB8. Xoá toàn bộ tiến độ: xoá cả trên cloud; máy khác (kể cả đang offline có dữ liệu cũ) không khôi phục lại', async () => {
  const server = createFakeServer();
  const A = device(server, UID_A);
  const B = device(server, UID_A);
  A.act((p, t) => learnAll(p, 'bai-1', t));
  A.act((p, t) => act.recordPracticeSession(p, [{ lessonId: 'bai-1', correct: true }], { id: uniq('ps'), at: t }));
  await A.sync(); await B.sync();
  server.online = false;
  B.act((p, t) => learnAll(p, 'bai-2', t)); // B học thêm khi offline
  server.online = true;
  A.act((p, t) => act.resetProgress(p, t));
  const s = await A.sync();
  assert.equal(s.state, 'synced');
  const left = server.paths(UID_A);
  assert.equal(left.filter((p) => p.includes('/lessons/') || p.includes('/practice/') || p.includes('/tests/')).length, 0, 'dữ liệu học trên cloud đã bị xoá');
  assert.equal(server.docs.get(`users/${UID_A}`).data.gen, 1);
  await B.sync();
  assert.deepEqual(B.progress().lessons, {}, 'B nhận lệnh xoá');
  assert.equal(B.progress().gen, 1);
  assert.equal(server.paths(UID_A).filter((p) => p.includes('/lessons/')).length, 0, 'dữ liệu cũ của B không quay lại cloud');
  const backup = JSON.parse(B.storage.getItem(`${accountKey(UID_A)}:before-reset`));
  assert.ok(backup.progress.lessons['bai-2'], 'dữ liệu cũ trên máy B được giữ một bản sao trên máy');
  // học tiếp sau khi xoá → đồng bộ bình thường
  B.act((p, t) => learnAll(p, 'bai-3', t));
  await B.sync(); await A.sync();
  assert.deepEqual(view(A.progress()).completed, ['bai-3']);
});

/* ================= Hai tab ================= */

test('ĐB9. Hai tab cùng tài khoản trên một máy cùng thay đổi → bộ nhớ máy và cloud có đủ thay đổi của cả hai tab', async () => {
  const server = createFakeServer();
  const storage = memStorage();
  const tab1 = device(server, UID_A, { storage });
  const tab2 = device(server, UID_A, { storage });
  await tab1.sync();
  const stale = tab2.progress(); // tab 2 đang giữ bản cũ trong bộ nhớ
  tab1.act((p, t) => learnAll(p, 'bai-12', t));
  // tab 2 ghi bản CŨ + thay đổi của nó (chưa nhận sự kiện của tab 1) → store gộp trước khi ghi
  const t2 = nextTime(stale, NOW + 50 * DAY);
  tab2.store.write(withClock(stale, act.setNickname(stale, 'Tab hai', t2), t2));
  tab2.engine.notifyLocalChange();
  const onDisk = normalizeProgress(JSON.parse(storage.getItem(accountKey(UID_A))));
  assert.ok(onDisk.lessons['bai-12']?.completedAt, 'bài của tab 1 còn');
  assert.equal(onDisk.profile.nickname, 'Tab hai', 'tên của tab 2 còn');
  await tab2.sync(); await tab1.sync();
  const B = device(server, UID_A);
  await B.sync();
  assert.ok(B.progress().lessons['bai-12'].completedAt);
  assert.equal(B.progress().profile.nickname, 'Tab hai');
});

/* ================= Tách biệt tài khoản ================= */

test('ĐB10. Đăng xuất rồi đăng nhập tài khoản khác trên cùng máy: dữ liệu tách biệt; không đọc được dữ liệu tài khoản khác', async () => {
  const server = createFakeServer();
  const storage = memStorage();
  const A = device(server, UID_A, { storage });
  A.act((p, t) => learnAll(p, 'bai-20', t));
  await A.sync();
  const B = device(server, UID_B, { storage }); // cùng máy, tài khoản B
  assert.equal(B.progress(), null, 'tài khoản B không thấy dữ liệu của A');
  await B.sync();
  assert.deepEqual(B.progress().lessons, {});
  assert.equal(server.paths(UID_B).some((p) => p.includes('bai-20')), false);
  // quy tắc bảo mật: B đọc / ghi đường dẫn của A → bị từ chối
  const sdkB = createFakeSdk(server, UID_B);
  await assert.rejects(sdkB.getDoc(sdkB.doc(sdkB.db, 'users', UID_A)), { code: 'permission-denied' });
  await assert.rejects(sdkB.getDocs(sdkB.collection(sdkB.db, 'users', UID_A, 'lessons')), { code: 'permission-denied' });
  await assert.rejects(sdkB.runTransaction(sdkB.db, async (tx) => { tx.set(sdkB.doc(sdkB.db, 'users', UID_A, 'lessons', 'bai-1'), { x: 1 }); }), { code: 'permission-denied' });
  const anon = createFakeSdk(server, null);
  await assert.rejects(anon.getDoc(anon.doc(anon.db, 'users', UID_A)), { code: 'permission-denied' });
  // bộ nhớ máy của tài khoản B lỡ chứa dữ liệu mang chủ A → bị cách ly, không hiển thị
  storage.setItem(accountKey(UID_B), storage.getItem(accountKey(UID_A)));
  const B2 = device(server, UID_B, { storage });
  assert.equal(B2.progress(), null);
  assert.ok([...storage.map.keys()].some((k) => k.startsWith(`${accountKey(UID_B)}:corrupt:`)), 'bản sai chủ được giữ riêng, không xoá');
  // A đăng nhập lại: dữ liệu của A còn nguyên trên máy
  assert.ok(device(server, UID_A, { storage }).progress().lessons['bai-20'].completedAt);
});

/* ================= Dữ liệu khách ================= */

test('ĐB11. Máy có dữ liệu khách (kể cả v1 cũ): đăng nhập KHÔNG tự gộp; đồng ý nhập → vào tài khoản, máy khác thấy; khách và v1 giữ nguyên', async () => {
  const server = createFakeServer();
  const v1Raw = JSON.stringify(sampleV1());
  const storage = memStorage({ [V1_KEY]: v1Raw });
  const guest = createLocalAdapter({ storage, specs: SPECS, addedIds: ADDED, now: () => NOW, randomId: () => 'may-khach' });
  const g = guest.load().progress;
  const guestRaw = storage.getItem(GUEST_KEY);
  const backupRaw = storage.getItem(V1_BACKUP_KEY);
  // tài khoản đã có dữ liệu từ máy khác
  const other = device(server, UID_A);
  other.act((p, t) => learnAll(p, 'bai-30', t));
  other.act((p, t) => act.setNickname(p, 'Tên tài khoản', t));
  await other.sync();
  // đăng nhập trên máy có dữ liệu khách
  const A = device(server, UID_A, { storage });
  await A.sync();
  assert.equal(A.progress().lessons['bai-1'], undefined, 'không tự gộp dữ liệu khách');
  assert.equal(server.paths(UID_A).some((p) => p.endsWith('/lessons/bai-1')), false, 'cloud không bị dữ liệu khách ghi vào');
  // người dùng đồng ý nhập
  A.act((p) => mergeGuestIntoAccount(p, g, { confirmed: true }).progress);
  await A.sync();
  await other.sync();
  const o = other.progress();
  for (const id of ['bai-1', 'bai-2', 'bai-30']) assert.ok(o.lessons[id], `máy khác thấy ${id}`);
  assert.equal(o.profile.nickname, 'Tên tài khoản', 'tên của tài khoản được giữ');
  assert.equal(toLegacyView(o).practice.sessions, toLegacyView(g).practice.sessions + 0);
  // nhập lại lần nữa: không nhân đôi (chỉ đồng hồ logic tăng)
  const noClock = (p) => stableStringify({ ...p, clock: 0 });
  const before = noClock(A.progress());
  A.act((p) => mergeGuestIntoAccount(p, g, { confirmed: true }).progress);
  assert.equal(noClock(A.progress()), before);
  // dữ liệu khách, v1 và bản sao lưu không đổi
  assert.equal(storage.getItem(GUEST_KEY), guestRaw);
  assert.equal(storage.getItem(V1_KEY), v1Raw);
  assert.equal(storage.getItem(V1_BACKUP_KEY), backupRaw);
});

/* ================= Đồng hồ máy sai ================= */

test('ĐB12. Máy có đồng hồ chạy nhanh 1 ngày không làm mất thay đổi mới hơn của máy có đồng hồ đúng', async () => {
  const server = createFakeServer();
  const fast = device(server, UID_A, { clockOffset: DAY });
  const real = device(server, UID_A);
  const q = SPECS.get('bai-1').warmUpIds[0];
  fast.act((p, t) => act.setNickname(p, 'Tên cũ', t));
  fast.act(answer('bai-1', q, false));
  await fast.sync();
  await real.sync(); // máy đúng giờ thấy thay đổi của máy nhanh
  real.act((p, t) => act.setNickname(p, 'Tên mới', t));
  real.act(answer('bai-1', q, true));
  await real.sync(); await fast.sync();
  for (const d of [fast, real]) {
    assert.equal(d.progress().profile.nickname, 'Tên mới');
    assert.equal(summarizeAnswer(d.progress().lessons['bai-1'].answers[q]).lastCorrect, true);
  }
});

/* ================= Giới hạn 30 bài kiểm tra ================= */

test('ĐB13. Mỗi máy 30 bài kiểm tra → sau đồng bộ cả hai giữ cùng 30 bài mới nhất, cloud 30 tài liệu, không dao động', async () => {
  const server = createFakeServer();
  const A = device(server, UID_A);
  const B = device(server, UID_A);
  A.act((p) => { let q = p; for (let i = 0; i < 30; i++) q = act.saveTestResult(q, { id: `kt-A${i}`, finishedAt: NOW + i, details: [] }); return q; });
  B.act((p) => { let q = p; for (let i = 0; i < 30; i++) q = act.saveTestResult(q, { id: `kt-B${i}`, finishedAt: NOW + 100 + i, details: [] }); return q; });
  await A.sync(); await B.sync(); await A.sync();
  same(A.progress().tests, B.progress().tests);
  assert.equal(A.progress().tests.length, 30);
  assert.ok(A.progress().tests.every((t) => t.id.startsWith('kt-B')));
  assert.equal(server.paths(UID_A).filter((p) => p.includes('/tests/')).length, 30);
  assert.equal((await A.sync()).lastResult.pushed, 0);
  assert.equal((await B.sync()).lastResult.pushed, 0);
});

/* ================= An toàn ================= */

test('ĐB14. Cloud thuộc phiên bản MathKids mới hơn → chặn: không ghi gì, dữ liệu trên máy giữ nguyên', async () => {
  const server = createFakeServer();
  server.docs.set(`users/${UID_A}`, { data: { schema: 3, gen: 0, rev: 5 }, version: 1 });
  const A = device(server, UID_A);
  A.act((p, t) => learnAll(p, 'bai-1', t));
  const before = A.storage.getItem(accountKey(UID_A));
  const s = await A.sync();
  assert.equal(s.state, 'blocked');
  assert.equal(server.stats.writes, 0);
  assert.equal(A.storage.getItem(accountKey(UID_A)), before);
});

test('ĐB15. Dữ liệu rất lớn (75 bài × 20 lượt/câu, 30 bài KT, 2000 lượt luyện tập): mỗi tài liệu nhỏ hơn nhiều so với 1 MiB', async (t) => {
  let p = normalizeProgress({ owner: { kind: 'account', uid: UID_A } });
  for (const id of ORDER) {
    p = learnAll(p, id, NOW);
    for (const qid of SPECS.get(id).questionIds) for (let k = 0; k < 19; k++) p = seq.recordAttempt(p, id, qid, { id: uniq('a'), correct: k % 2 === 0, at: NOW + k }, SPECS.get(id), ORDER).progress;
  }
  for (let i = 0; i < 2000; i++) p = act.recordPracticeSession(p, [{ lessonId: 'bai-1', correct: true }], { id: `ps-${i}`, at: NOW + i });
  for (let i = 0; i < 30; i++) p = act.saveTestResult(p, { id: `kt-${i}`, finishedAt: NOW + i, details: Array.from({ length: 20 }, (_, k) => ({ q: { id: `q${k}`, type: 'mcq', prompt: 'Câu hỏi khá dài '.repeat(10), options: ['1', '2', '3', '4'] }, response: '1', correct: true })) });
  const { docs } = encodeProgress(p);
  const sizes = [...docs.values()].map((d) => Buffer.byteLength(JSON.stringify(d)));
  const max = Math.max(...sizes);
  assert.ok(max < 200_000, `tài liệu lớn nhất ${max} byte`);
  const server = createFakeServer();
  const A = device(server, UID_A);
  A.store.write(p);
  A.engine.notifyLocalChange();
  assert.equal((await A.sync()).state, 'synced');
  const B = device(server, UID_A);
  await B.sync();
  assert.equal(attempts(B.progress()), attempts(p));
  t.diagnostic(`${docs.size} tài liệu, lớn nhất ${(max / 1024).toFixed(1)} KB, tổng ${(sizes.reduce((a, b) => a + b, 0) / 1024).toFixed(0)} KB`);
});
