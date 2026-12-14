// Kiểm thử NỀN TẢNG DỮ LIỆU cho tài khoản + đồng bộ (GĐ 2) – hàm thuần, không Firebase. Chạy: node --test scripts/tests/
// Mỗi nhóm ứng với một lỗi dữ liệu đã phát hiện khi rà soát GĐ 2 (R1–R7).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeProgress, mergeGuestIntoAccount } from '../../src/domain/merge.js';
import {
  createEmptyProgress, normalizeProgress, summarizeAnswer, nextTime, withClock, canonicalTests, MAX_TESTS,
  OwnerMismatchError, toLegacyView,
} from '../../src/domain/progressModel.js';
import { planSync, stableStringify, hasMeaningfulData } from '../../src/domain/sync.js';
import { encodeProgress, decodeDocs, docIdFor, idFromDocId, splitPath } from '../../src/domain/cloudDocs.js';
import * as act from '../../src/domain/legacyActions.js';
import * as seq from '../../src/domain/sequence.js';
import { createLocalAdapter, GUEST_KEY, V1_KEY } from '../../src/services/storage.js';
import { SPECS, ORDER, NOW, ADDED, sampleV1 } from './fixtures.mjs';
import { memStorage } from './fakeFirestore.mjs';

const same = (a, b, msg) => assert.equal(stableStringify(a), stableStringify(b), msg);
const spec1 = SPECS.get('bai-1');
const answer = (p, qid, id, correct, at) => seq.recordAttempt(p, 'bai-1', qid, { id, correct, at }, spec1, ORDER).progress;
const acct = (uid) => ({ kind: 'account', uid });

/* ---------- R1: xoá toàn bộ tiến độ không bị cloud / thiết bị cũ khôi phục ---------- */

test('NT1. Xoá tiến độ (gen + 1) thắng mọi dữ liệu cũ khi gộp, theo mọi thứ tự; dữ liệu SAU khi xoá được giữ', () => {
  let old = createEmptyProgress();
  old = answer(old, spec1.questionIds[0], 'a-old', true, NOW);
  old = act.saveTestResult(old, { id: 'kt-old', finishedAt: NOW, details: [] });
  old = act.setNickname(old, 'Bin', NOW);
  const reset = act.resetProgress(old, NOW + 10);
  assert.equal(reset.gen, 1);
  assert.equal(reset.resetAt, NOW + 10);
  for (const m of [mergeProgress(reset, old), mergeProgress(old, reset)]) {
    assert.deepEqual(m.lessons, {});
    assert.deepEqual(m.tests, []);
    assert.equal(m.profile.nickname, '');
    assert.equal(m.gen, 1);
  }
  // planSync (cache trên máy đã xoá, cloud còn dữ liệu cũ) → không khôi phục, cần ghi bản đã xoá lên cloud
  const plan = planSync(reset, old);
  assert.equal(plan.status, 'ok');
  assert.deepEqual(plan.merged.lessons, {});
  assert.equal(plan.pushNeeded, true);
  // học tiếp sau khi xoá: gộp với bản cũ vẫn giữ phần mới
  const after = answer(reset, spec1.questionIds[1], 'a-new', true, NOW + 20);
  const m2 = mergeProgress(old, after);
  assert.deepEqual(Object.keys(m2.lessons['bai-1'].answers), [spec1.questionIds[1]]);
  // hai thiết bị cùng xoá (cùng gen 1) rồi cùng học → giữ dữ liệu sau xoá của CẢ HAI
  const r2 = answer(act.resetProgress(old, NOW + 11), spec1.questionIds[2], 'a-other', false, NOW + 21);
  const m3 = mergeProgress(after, r2);
  assert.equal(Object.keys(m3.lessons['bai-1'].answers).length, 2);
});

test('NT2. Gộp có gen, chủ dữ liệu và trường lạ vẫn giao hoán, kết hợp, luỹ đẳng (400 bộ ngẫu nhiên)', () => {
  let s = 99;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
  const pick = (a) => a[Math.floor(r() * a.length)];
  const gen = () => {
    let p = createEmptyProgress();
    p.gen = pick([0, 0, 1, 2]);
    p.owner = pick([null, acct('uidX')]);
    for (let i = 0; i < 3; i++) if (r() < 0.6) p = answer(p, pick(spec1.questionIds), `a-${Math.floor(r() * 6)}`, r() < 0.5, NOW + Math.floor(r() * 20));
    for (let i = 0; i < 3; i++) if (r() < 0.5) p.tests.push({ id: `kt-${Math.floor(r() * 40)}`, finishedAt: NOW + Math.floor(r() * 40), details: [] });
    if (r() < 0.4) p.extraField = { v: Math.floor(r() * 3) };
    if (r() < 0.3) p.profile = { nickname: pick(['A', 'B']), updatedAt: Math.floor(r() * 3) };
    return normalizeProgress(p);
  };
  for (let i = 0; i < 400; i++) {
    const [a, b, c] = [gen(), gen(), gen()];
    same(mergeProgress(a, b), mergeProgress(b, a), `giao hoán #${i}`);
    same(mergeProgress(mergeProgress(a, b), c), mergeProgress(a, mergeProgress(b, c)), `kết hợp #${i}`);
    same(mergeProgress(a, mergeProgress(a, b)), mergeProgress(a, b), `luỹ đẳng #${i}`);
  }
});

/* ---------- R2: giới hạn 30 bài kiểm tra thống nhất với phép gộp ---------- */

test('NT3. 30 bài kiểm tra: lưu và gộp cùng quy tắc → không còn dao động 30 ↔ 61', () => {
  let a = createEmptyProgress();
  let b = createEmptyProgress();
  for (let i = 0; i < 30; i++) {
    a = act.saveTestResult(a, { id: `kt-a${i}`, finishedAt: NOW + i, details: [] });
    b = act.saveTestResult(b, { id: `kt-b${i}`, finishedAt: NOW + 100 + i, details: [] });
  }
  const merged = mergeProgress(a, b);
  assert.equal(merged.tests.length, MAX_TESTS);
  const afterNew = act.saveTestResult(merged, { id: 'kt-new', finishedAt: NOW + 1000, details: [] });
  assert.equal(afterNew.tests.length, MAX_TESTS);
  const resync = planSync(afterNew, merged);
  assert.equal(resync.merged.tests.length, MAX_TESTS);
  same(resync.merged.tests, afterNew.tests);
  assert.equal(resync.localChanged, false);
  // trùng ID → giữ một bản; sắp mới nhất trước
  const list = canonicalTests([{ id: 'x', finishedAt: 1 }, { id: 'y', finishedAt: 5 }, { id: 'x', finishedAt: 9 }]);
  assert.deepEqual(list.map((t) => t.id), ['y', 'x']);
});

/* ---------- R4: không phụ thuộc hoàn toàn vào đồng hồ máy ---------- */

test('NT4. Đồng hồ logic: thao tác sau khi đã thấy dữ liệu máy khác luôn thắng, kể cả khi đồng hồ máy chạy chậm', () => {
  const DAY = 86_400_000;
  // máy A (đồng hồ nhanh 1 ngày) đặt tên, trả lời SAI
  let A = createEmptyProgress();
  let t = nextTime(A, NOW + DAY);
  A = withClock(A, act.setNickname(A, 'Tên A', t), t);
  t = nextTime(A, NOW + DAY);
  A = withClock(A, answer(A, spec1.questionIds[0], 'a-fast', false, t), t);
  // máy B (đồng hồ ĐÚNG, chậm hơn A) đồng bộ, THẤY bản của A, rồi mới sửa tên và trả lời ĐÚNG
  let B = mergeProgress(createEmptyProgress(), A);
  t = nextTime(B, NOW + 3_600_000);
  assert.ok(t > A.clock, 'thời điểm của B lớn hơn mọi thời điểm đã thấy');
  B = withClock(B, act.setNickname(B, 'Tên B', t), t);
  t = nextTime(B, NOW + 3_600_000);
  B = withClock(B, answer(B, spec1.questionIds[0], 'a-real', true, t), t);
  for (const m of [mergeProgress(A, B), mergeProgress(B, A)]) {
    assert.equal(m.profile.nickname, 'Tên B');
    assert.equal(summarizeAnswer(m.lessons['bai-1'].answers[spec1.questionIds[0]]).lastCorrect, true);
  }
  // nextTime không bao giờ lùi và luôn lớn hơn mọi thời điểm có trong dữ liệu (kể cả dữ liệu cũ chưa có clock)
  const legacy = normalizeProgress({ schemaVersion: 2, profile: { nickname: 'x', updatedAt: NOW + 5 * DAY } });
  assert.equal(legacy.clock, 0);
  assert.ok(nextTime(legacy, NOW) > NOW + 5 * DAY);
  assert.equal(withClock(A, A, NOW * 2), A, 'không đổi gì → giữ nguyên đối tượng');
});

/* ---------- R5: hai tab cùng ghi không mất thao tác ---------- */

test('NT5. Hai tab (khách) cùng ghi: đọc → gộp → ghi, không tab nào làm mất thao tác của tab kia', () => {
  const storage = memStorage();
  const tab1 = createLocalAdapter({ storage, specs: SPECS, addedIds: ADDED, now: () => NOW });
  const tab2 = createLocalAdapter({ storage, specs: SPECS, addedIds: ADDED, now: () => NOW });
  const base1 = tab1.load().progress;
  const base2 = tab2.load().progress;
  const s1 = tab1.saveMerged(answer(base1, spec1.questionIds[0], 'a-tab1', true, NOW + 1));
  assert.equal(s1.ok, true);
  // tab 2 chưa nhận sự kiện của tab 1, ghi bản của mình
  const s2 = tab2.saveMerged(act.saveTestResult(base2, { id: 'kt-tab2', finishedAt: NOW + 2, details: [] }));
  const saved = JSON.parse(storage.getItem(GUEST_KEY));
  assert.ok(saved.lessons['bai-1'].answers[spec1.questionIds[0]].attempts['a-tab1'], 'câu trả lời của tab 1 còn');
  assert.equal(saved.tests[0].id, 'kt-tab2', 'bài kiểm tra của tab 2 còn');
  same(s2.progress, saved, 'tab 2 nhận lại bản đã gộp để hiển thị');
  // xoá ở một tab → tab kia ghi bản cũ cũng không khôi phục
  const r = tab1.saveMerged(act.resetProgress(s2.progress, NOW + 3));
  const s3 = tab2.saveMerged(act.visitLesson(s2.progress, 'bai-2', NOW + 4));
  assert.deepEqual(s3.progress.lessons, {});
  assert.equal(s3.progress.gen, r.progress.gen);
  // không bao giờ ghi khoá v1
  assert.equal(storage.getItem(V1_KEY), null);
});

/* ---------- R6: định danh chủ dữ liệu, giữ trường lạ ---------- */

test('NT6. Chủ dữ liệu: không gộp hai tài khoản; dữ liệu cũ (owner null) gộp được; trường lạ được giữ', () => {
  const a = { ...createEmptyProgress(), owner: acct('uidA') };
  const b = { ...createEmptyProgress(), owner: acct('uidB') };
  assert.throws(() => mergeProgress(a, b), OwnerMismatchError);
  assert.throws(() => mergeProgress({ ...a, owner: { kind: 'guest' } }, a), OwnerMismatchError);
  assert.equal(planSync(a, b).reason, 'owner-mismatch');
  assert.deepEqual(mergeProgress(a, createEmptyProgress()).owner, acct('uidA'));
  const n = normalizeProgress({ schemaVersion: 2, owner: acct('uidA'), gen: 3, resetAt: NOW, clock: NOW + 1, newFieldFromFuture: { x: [1, 2] }, bad: undefined });
  assert.deepEqual(n.owner, acct('uidA'));
  assert.equal(n.gen, 3);
  assert.deepEqual(n.newFieldFromFuture, { x: [1, 2] });
  assert.equal('bad' in n, false);
  assert.deepEqual(normalizeProgress({ owner: { kind: 'account', uid: 'có/khoảng trắng' } }).owner, null, 'uid không hợp lệ → bỏ');
  same(normalizeProgress(n), n, 'chuẩn hoá luỹ đẳng');
});

/* ---------- Dữ liệu khách → tài khoản ---------- */

test('NT7. Nhập dữ liệu khách: chỉ khi xác nhận; gắn chủ + thế hệ tài khoản; tài khoản đã có tên/cài đặt thì giữ; nhập lại không nhân đôi', () => {
  let account = { ...createEmptyProgress(), owner: acct('uidA'), gen: 2 };
  account = act.setNickname(account, 'Tên tài khoản', NOW);
  account = act.setSetting(account, 'largeText', true, NOW);
  account = answer(account, spec1.questionIds[0], 'a-acc', true, NOW);
  let guest = createEmptyProgress();
  guest = act.setNickname(guest, 'Tên khách', NOW + 99);
  guest = answer(guest, spec1.questionIds[1], 'a-guest', false, NOW + 1);
  guest = act.recordPracticeSession(guest, [{ lessonId: 'bai-1', correct: true }], { id: 'ps-g', at: NOW + 2 });
  assert.equal(mergeGuestIntoAccount(account, guest).merged, false);
  const r = mergeGuestIntoAccount(account, guest, { confirmed: true });
  assert.equal(r.merged, true);
  const p = r.progress;
  assert.deepEqual(p.owner, acct('uidA'));
  assert.equal(p.gen, 2, 'dữ liệu khách không bị coi là trước lần xoá');
  assert.equal(p.profile.nickname, 'Tên tài khoản');
  assert.equal(p.settings.largeText, true);
  assert.equal(Object.keys(p.lessons['bai-1'].answers).length, 2);
  assert.equal(toLegacyView(p).practice.sessions, 1);
  same(mergeGuestIntoAccount(p, guest, { confirmed: true }).progress, p, 'nhập lại → không nhân đôi');
  // tài khoản mới (chưa đặt tên) → lấy tên khách
  const fresh = mergeGuestIntoAccount({ ...createEmptyProgress(), owner: acct('uidB') }, guest, { confirmed: true }).progress;
  assert.equal(fresh.profile.nickname, 'Tên khách');
  assert.equal(hasMeaningfulData(fresh), true);
});

/* ---------- Tài liệu cloud ---------- */

test('NT8. Mã hoá ↔ giải mã tài liệu cloud: đủ, đúng, không undefined / mảng lồng mảng; ID tài liệu đảo ngược được', () => {
  const s = memStorage({ [V1_KEY]: JSON.stringify(sampleV1()) });
  let p = createLocalAdapter({ storage: s, specs: SPECS, addedIds: ADDED, now: () => NOW, randomId: () => 'may-1' }).load().progress;
  p = { ...p, owner: acct('uidA'), gen: 1, resetAt: NOW - 5, clock: NOW + 9, futureField: { a: 1 } };
  p = act.recordPracticeSession(p, [{ lessonId: 'bai-2', correct: true }], { id: 'ps-x', at: NOW + 3 });
  p = normalizeProgress(p);
  const { root, docs } = encodeProgress(p);
  assert.deepEqual(root, { schema: 2, gen: 1, resetAt: NOW - 5, clock: NOW + 9 });
  const groups = new Set([...docs.keys()].map((k) => splitPath(k).group));
  assert.deepEqual([...groups].sort(), ['lessons', 'practice', 'profile', 'progress', 'settings', 'tests']);
  const scan = (v, inArr = false) => {
    assert.notEqual(v, undefined);
    if (Array.isArray(v)) { assert.equal(inArr, false, 'mảng lồng mảng'); v.forEach((x) => scan(x, true)); } else if (v && typeof v === 'object') Object.values(v).forEach((x) => scan(x));
  };
  for (const payload of docs.values()) { scan(payload); assert.ok(JSON.stringify(payload).length < 100_000); }
  const list = [...docs].map(([path, data]) => ({ ...splitPath(path), data: { ...data, gen: 1, rev: 7 } }));
  same(decodeDocs(root, list, acct('uidA')), p, 'giải mã lại đúng bản gốc');
  // tài liệu thế hệ cũ bị bỏ qua
  const withStale = [...list, { group: 'lessons', docId: 'bai-75', data: { lessonId: 'bai-75', completedAt: NOW, gen: 0 } }];
  assert.equal(decodeDocs(root, withStale).lessons['bai-75'], undefined);
  for (const id of ['v1-aggregate:may-1', 'kt-abc', 'a/b.c', 'ừ']) assert.equal(idFromDocId(docIdFor(id)), id);
  assert.match(docIdFor('v1-aggregate:may-1'), /^[A-Za-z0-9_~-]+$/);
});
