// Kiểm thử đồng bộ cloud – hàm thuần (GĐ 1 kế hoạch tài khoản). Chạy: node --test scripts/tests/
// Không dùng Firebase: "cloud" ở đây là một biến trong bộ nhớ, mô phỏng tài liệu Firestore.
import test from 'node:test';
import assert from 'node:assert/strict';
import { planSync, hasMeaningfulData, guestSummary, estimateSize, stableStringify, classifyRaw, FIRESTORE_DOC_LIMIT } from '../../src/domain/sync.js';
import { mergeProgress, mergeGuestIntoAccount } from '../../src/domain/merge.js';
import { mergeAndReconcile } from '../../src/domain/progression.js';
import { createEmptyProgress, createEmptyLesson, normalizeProgress, summarizeAnswer, practiceTotals, SECTION_KEYS } from '../../src/domain/progressModel.js';
import { migrateV1toV2 } from '../../src/domain/migrate.js';
import * as act from '../../src/domain/legacyActions.js';
import { ORDER, SPECS, NOW, OPTS, sampleV1 } from './fixtures.mjs';

const same = (a, b, msg) => assert.equal(stableStringify(a), stableStringify(b), msg);
const RC = { specs: SPECS, order: ORDER, now: NOW }; // đối chiếu lại sau khi gộp (như ProgressContext)

/* ---------- Thiết bị giả: cache trên máy + thao tác học ---------- */
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
}
const attempt = (p, lessonId, qid, id, correct, at) => act.recordLessonAnswer(p, lessonId, qid, { id, correct, at });
const countAttempts = (p) => Object.values(p.lessons).reduce((s, L) => s + Object.values(L.answers).reduce((t, e) => t + Object.keys(e.attempts).length, 0), 0);

/** Một lượt đồng bộ của thiết bị (mô phỏng transaction: đọc cloud mới nhất → gộp → ghi nếu cần). */
function syncDevice(device, cloud, opts) {
  const plan = planSync(device.local, cloud.doc, opts);
  assert.equal(plan.status, 'ok');
  if (plan.pushNeeded) { cloud.doc = structuredClone(plan.merged); cloud.writes++; }
  if (plan.localChanged) device.local = plan.merged;
  return plan;
}

/** Tiến độ có dữ liệu ở nhiều nơi (dùng nhiều lần). */
function richProgress(tag, at = NOW) {
  let p = createEmptyProgress();
  const q1 = SPECS.get('bai-1').questionIds;
  p = attempt(p, 'bai-1', q1[0], `${tag}-a1`, true, at);
  p = attempt(p, 'bai-1', q1[1], `${tag}-a2`, false, at + 1);
  p = act.recordPracticeSession(p, [{ lessonId: 'bai-1', correct: true }, { lessonId: 'bai-2', correct: false }], { id: `ps-${tag}`, at: at + 2 });
  p = act.saveTestResult(p, { id: `kt-${tag}`, finishedAt: at + 3, score: 8, details: [{ q: { id: 'x', lessonId: 'bai-1' }, response: '1', correct: true }] });
  p = act.visitLesson(p, 'bai-1', at + 4);
  return p;
}

/* ================= planSync: cơ bản ================= */

test('SY1. Cloud chưa có, máy rỗng → không tạo tài liệu rỗng, không đổi máy', () => {
  for (const local of [null, undefined, createEmptyProgress()]) {
    const plan = planSync(local, null);
    assert.equal(plan.status, 'ok');
    assert.equal(plan.remoteStatus, 'missing');
    assert.equal(plan.pushNeeded, false);
    same(plan.merged, mergeProgress(createEmptyProgress(), createEmptyProgress()));
  }
  assert.equal(planSync(createEmptyProgress(), null).localChanged, false);
});

test('SY2. Cloud chưa có, máy có dữ liệu → ghi lên cloud đúng bản trên máy', () => {
  const local = richProgress('A');
  const plan = planSync(local, null);
  assert.equal(plan.pushNeeded, true);
  assert.equal(plan.localChanged, false);
  same(plan.merged, mergeProgress(local, createEmptyProgress()));
});

test('SY3. Cloud có, máy rỗng (thiết bị mới đăng nhập) → kéo về máy, không ghi lên cloud', () => {
  const remote = richProgress('R');
  const plan = planSync(null, remote);
  assert.equal(plan.pushNeeded, false);
  assert.equal(plan.localChanged, true);
  same(plan.merged, mergeProgress(remote, createEmptyProgress()));
});

test('SY4. Kết quả planSync trùng với các hàm gộp hiện có (tương thích merge.js / progression.js)', () => {
  const a = richProgress('A');
  const b = richProgress('B', NOW + 100);
  same(planSync(a, b).merged, mergeProgress(a, b));
  same(planSync(a, b, RC).merged, mergeAndReconcile(a, b, SPECS, ORDER, NOW));
  // đổi vai trò máy/cloud: cùng bản gộp
  same(planSync(a, b).merged, planSync(b, a).merged);
});

/* ================= Đồng bộ đồng thời ================= */

test('SY5. Hai thiết bị học song song trên cùng tài khoản → hội tụ, không mất, không đếm trùng lượt thử', () => {
  const q = SPECS.get('bai-1').questionIds;
  for (const order of [['A', 'B'], ['B', 'A']]) {
    const cloud = { doc: richProgress('R0'), writes: 0 };
    const dev = { A: { local: structuredClone(cloud.doc) }, B: { local: structuredClone(cloud.doc) } };
    // Cùng một câu hỏi, mỗi máy một lượt thử (ID khác nhau), cùng thời điểm
    dev.A.local = attempt(dev.A.local, 'bai-1', q[2], 'A-x', true, NOW + 10);
    dev.B.local = attempt(dev.B.local, 'bai-1', q[2], 'B-x', false, NOW + 10);
    dev.A.local = act.saveTestResult(dev.A.local, { id: 'kt-A', finishedAt: NOW + 11, score: 9, details: [] });
    dev.B.local = act.recordPracticeSession(dev.B.local, [{ lessonId: 'bai-3', correct: true }], { id: 'ps-B', at: NOW + 12 });
    dev.A.local = act.setNickname(dev.A.local, 'Bin', NOW + 13);
    dev.B.local = act.setSetting(dev.B.local, 'largeText', true, NOW + 14);

    for (const id of order) syncDevice(dev[id], cloud);
    for (const id of order) syncDevice(dev[id], cloud); // máy đồng bộ trước nhận phần của máy sau

    same(dev.A.local, cloud.doc, `A khớp cloud (${order})`);
    same(dev.B.local, cloud.doc, `B khớp cloud (${order})`);
    const ans = cloud.doc.lessons['bai-1'].answers[q[2]];
    assert.deepEqual(Object.keys(ans.attempts).sort(), ['A-x', 'B-x']);
    assert.equal(summarizeAnswer(ans).count, 2);
    assert.equal(countAttempts(cloud.doc), countAttempts(richProgress('R0')) + 2);
    assert.deepEqual(cloud.doc.tests.map((t) => t.id).sort(), ['kt-A', 'kt-R0']);
    assert.equal(practiceTotals(cloud.doc).sessions, 2);
    assert.equal(cloud.doc.profile.nickname, 'Bin');
    assert.equal(cloud.doc.settings.largeText, true);
    // Vòng tiếp theo: không còn gì để ghi
    assert.equal(planSync(dev.A.local, cloud.doc).pushNeeded, false);
    assert.equal(planSync(dev.B.local, cloud.doc).localChanged, false);
  }
});

test('SY6. Ghi đè do đọc bản cũ (không dùng transaction) vẫn tự phục hồi khi máy còn giữ cache', () => {
  // Vì vậy (quyết định 3) cache tài khoản chỉ được xoá SAU khi đồng bộ thành công.
  const q = SPECS.get('bai-2').questionIds;
  const R0 = richProgress('R0');
  const cloud = { doc: structuredClone(R0), writes: 0 };
  const A = { local: attempt(structuredClone(R0), 'bai-2', q[0], 'A-1', true, NOW + 20) };
  const B = { local: attempt(structuredClone(R0), 'bai-2', q[1], 'B-1', true, NOW + 21) };
  const staleB = planSync(B.local, R0); // B đọc cloud TRƯỚC khi A ghi
  syncDevice(A, cloud);                 // A ghi
  cloud.doc = structuredClone(staleB.merged); // B ghi đè bằng bản tính từ dữ liệu cũ → mất lượt A-1 trên cloud
  assert.equal(cloud.doc.lessons['bai-2'].answers[q[0]], undefined);
  syncDevice(A, cloud); // A đồng bộ lại: cache trên máy còn A-1 → đẩy lên lại
  syncDevice(B, cloud);
  same(A.local, cloud.doc);
  same(B.local, cloud.doc);
  assert.ok(cloud.doc.lessons['bai-2'].answers[q[0]].attempts['A-1']);
  assert.ok(cloud.doc.lessons['bai-2'].answers[q[1]].attempts['B-1']);
});

test('SY7. Ba thiết bị, thứ tự đồng bộ ngẫu nhiên (200 kịch bản) → cùng hội tụ về bản gộp của tất cả', () => {
  const r = rng(20261205);
  const lessons = ORDER.slice(0, 5);
  for (let run = 0; run < 200; run++) {
    const cloud = { doc: null, writes: 0 };
    const devs = ['A', 'B', 'C'].map((name) => ({ name, local: createEmptyProgress() }));
    const all = [];
    let n = 0;
    for (let step = 0; step < 12; step++) {
      const d = devs[Math.floor(r() * 3)];
      if (r() < 0.6) {
        const lid = lessons[Math.floor(r() * lessons.length)];
        const qs = SPECS.get(lid).questionIds;
        const qid = qs[Math.floor(r() * qs.length)];
        const id = `${d.name}-${n++}`;
        d.local = attempt(d.local, lid, qid, id, r() < 0.5, NOW + Math.floor(r() * 30));
        all.push(id);
      } else {
        syncDevice(d, cloud, r() < 0.5 ? RC : {});
      }
    }
    // Đồng bộ đủ hai vòng: ai cũng nhận được phần của người khác
    for (let k = 0; k < 2; k++) for (const d of devs) syncDevice(d, cloud);
    const expected = devs.reduce((acc, d) => mergeProgress(acc, d.local), createEmptyProgress());
    for (const d of devs) same(d.local, cloud.doc ?? mergeProgress(createEmptyProgress(), createEmptyProgress()), `#${run} ${d.name}`);
    if (cloud.doc) same(cloud.doc, expected, `#${run} cloud`);
    assert.equal(cloud.doc ? countAttempts(cloud.doc) : 0, all.length, `#${run} số lượt thử`);
  }
});

/* ================= Đồng bộ lặp lại ================= */

test('SY8. Đồng bộ lặp lại nhiều lần → không ghi thừa, kết quả không đổi (có và không đối chiếu lại)', () => {
  for (const opts of [{}, RC]) {
    const cloud = { doc: richProgress('R'), writes: 0 };
    const dev = { local: richProgress('L', NOW + 50) };
    syncDevice(dev, cloud, opts);
    const writesAfterFirst = cloud.writes;
    const snapshot = stableStringify(cloud.doc);
    for (let i = 0; i < 5; i++) {
      const plan = syncDevice(dev, cloud, opts);
      assert.equal(plan.pushNeeded, false, `vòng ${i}`);
      assert.equal(plan.localChanged, false, `vòng ${i}`);
    }
    assert.equal(cloud.writes, writesAfterFirst);
    assert.equal(stableStringify(cloud.doc), snapshot);
  }
});

test('SY9. Đối chiếu sau khi gộp (opts) hoàn thành phần tự động; thiếu opts thì chỉ gộp', () => {
  const id = ORDER.find((x) => SPECS.get(x).practiceIds.length && SPECS.get(x).applicationIds.length);
  const spec = SPECS.get(id);
  // Máy A: xong 5 phần đầu. Máy B: đã thử mọi câu Thực hành + Vận dụng.
  const a = createEmptyProgress();
  a.lessons[id] = createEmptyLesson();
  for (const k of SECTION_KEYS.slice(0, 5)) a.lessons[id].sections[k] = { doneAt: NOW - 100 };
  let b = createEmptyProgress();
  for (const q of [...spec.practiceIds, ...spec.applicationIds]) b = attempt(b, id, q, `B-${q}`, false, NOW - 50);

  const plain = planSync(a, b).merged.lessons[id];
  assert.equal(plain.sections.practice, undefined);
  const rec = planSync(a, b, RC).merged.lessons[id];
  assert.deepEqual(rec.sections.practice, { doneAt: NOW });
  assert.deepEqual(rec.sections.application, { doneAt: NOW });
  assert.equal(rec.sections.textbook, undefined, 'phần SGK vẫn cần bấm "Hoàn thành bài"');
  assert.equal(rec.completedAt, null);
});

/* ================= Dữ liệu không hợp lệ ================= */

test('SY10. Cloud hỏng / phiên bản mới hơn → chặn: không ghi lên cloud, không đổi máy, không ném lỗi', () => {
  const local = richProgress('L');
  const cases = [
    ['abc', 'remote-invalid'], ['{hỏng', 'remote-invalid'], [42, 'remote-invalid'], [[], 'remote-invalid'],
    [{}, 'remote-invalid'], [{ schemaVersion: 1, lessons: {} }, 'remote-invalid'], [{ version: 1, completedLessons: {} }, 'remote-invalid'],
    [{ schemaVersion: 3, lessons: {} }, 'remote-unsupported'],
  ];
  for (const [remote, reason] of cases) {
    const plan = planSync(local, remote);
    assert.equal(plan.status, 'blocked', JSON.stringify(remote));
    assert.equal(plan.reason, reason);
    assert.equal(plan.pushNeeded, false);
    assert.equal(plan.localChanged, false);
    same(plan.merged, mergeProgress(local, createEmptyProgress()), 'vẫn dùng bản trên máy');
  }
});

test('SY11. Cache trên máy hỏng → dùng bản cloud, báo localChanged để nơi gọi giữ bản hỏng; máy phiên bản mới hơn → chặn', () => {
  const remote = richProgress('R');
  for (const local of ['{hỏng', 'null-ish', [], 7, { schemaVersion: 1 }]) {
    const plan = planSync(local, remote);
    assert.equal(plan.status, 'ok');
    assert.equal(plan.localStatus, 'invalid');
    assert.equal(plan.localChanged, true);
    assert.equal(plan.pushNeeded, false, 'không ghi gì lên cloud vì máy hỏng');
    same(plan.merged, mergeProgress(remote, createEmptyProgress()));
  }
  const up = planSync({ schemaVersion: 3 }, remote);
  assert.equal(up.status, 'blocked');
  assert.equal(up.reason, 'local-unsupported');
  assert.equal(up.pushNeeded, false);
});

test('SY12. schemaVersion 2 nhưng trường bên trong hỏng → chuẩn hoá, giữ phần hợp lệ, không ném lỗi', () => {
  const remote = {
    schemaVersion: 2,
    profile: 'x', settings: [], recentLessons: [1, null, { lessonId: 'bai-1', at: NOW }],
    lessons: { 'bai-1': { answers: { q: { attempts: { ok: { correct: true, at: NOW }, bad: { correct: 'có', at: -1 } } } }, sections: 'x' }, 'bai-2': 5 },
    practiceSessions: [null, 3, { id: 'ps-1', kind: 'session', at: NOW, items: [] }],
    tests: [1, { id: 'kt-1', finishedAt: NOW, details: [] }],
    orphans: 'x',
    serverUpdatedAt: { seconds: 1 }, // trường lạ (không thuộc v2) – GĐ 2: được GIỮ NGUYÊN (lỗi 6 của báo cáo audit)
  };
  const plan = planSync(richProgress('L'), remote);
  assert.equal(plan.status, 'ok');
  assert.deepEqual(Object.keys(plan.merged.lessons['bai-1'].answers.q.attempts), ['ok']);
  assert.ok(plan.merged.tests.some((t) => t.id === 'kt-1'));
  assert.ok(plan.merged.practiceSessions.some((s) => s.id === 'ps-1'));
  assert.deepEqual(plan.merged.serverUpdatedAt, { seconds: 1 });
  assert.equal(classifyRaw(JSON.stringify(remote)).status, 'ok', 'chuỗi JSON cũng đọc được');
});

test('SY13. planSync và các hàm tóm tắt KHÔNG sửa đối tượng đầu vào', () => {
  const local = richProgress('L');
  const remote = richProgress('R', NOW + 5);
  const [l0, r0] = [structuredClone(local), structuredClone(remote)];
  planSync(local, remote, RC);
  guestSummary(local, ORDER);
  hasMeaningfulData(remote);
  estimateSize(local);
  assert.deepEqual(local, l0);
  assert.deepEqual(remote, r0);
});

/* ================= Dữ liệu khách ================= */

test('SY14. hasMeaningfulData: chỉ dữ liệu học thật mới tính', () => {
  assert.equal(hasMeaningfulData(createEmptyProgress()), false);
  for (const bad of [null, undefined, 'abc', 5, []]) assert.equal(hasMeaningfulData(bad), false);
  // chỉ tên, cài đặt, bài vừa mở, bản ghi bài rỗng → không tính
  let p = act.setNickname(createEmptyProgress(), 'Bin', NOW);
  p = act.setSetting(p, 'largeText', true, NOW);
  p = act.visitLesson(p, 'bai-1', NOW);
  p.lessons['bai-1'] = createEmptyLesson();
  assert.equal(hasMeaningfulData(p), false);
  // từng loại dữ liệu học → tính
  const q = SPECS.get('bai-1').questionIds[0];
  assert.equal(hasMeaningfulData(attempt(createEmptyProgress(), 'bai-1', q, 'a', false, NOW)), true, 'lượt thử sai vẫn tính');
  assert.equal(hasMeaningfulData(act.recordPracticeSession(createEmptyProgress(), [], { id: 'ps', at: NOW })), true);
  assert.equal(hasMeaningfulData(act.saveTestResult(createEmptyProgress(), { id: 'kt', finishedAt: NOW, details: [] })), true);
  const s = createEmptyProgress(); s.lessons['bai-1'] = { ...createEmptyLesson(), sections: { objectives: { doneAt: NOW } } };
  assert.equal(hasMeaningfulData(s), true);
  const d = createEmptyProgress(); d.lessons['bai-1'] = { ...createEmptyLesson(), discoverySeen: [0] };
  assert.equal(hasMeaningfulData(d), true);
  const o = createEmptyProgress(); o.orphans = { lessons: { 'bai-99': {} }, answers: {}, seen: {} };
  assert.equal(hasMeaningfulData(o), true, 'dữ liệu v1 không khớp nội dung vẫn là dữ liệu của người học');
});

test('SY15. guestSummary của dữ liệu khách chuyển từ v1 (sampleV1) khớp báo cáo chuyển đổi', () => {
  const { progress: guest, report } = migrateV1toV2(sampleV1(), OPTS);
  const s = guestSummary(guest, ORDER);
  assert.equal(s.meaningful, true);
  assert.equal(s.completedLessons, report.classes.A.length + report.classes.B.length);
  assert.equal(s.inProgressLessons, report.classes.C.length);
  assert.equal(s.tests, 2);
  assert.equal(s.practiceSessions, 4);
  assert.equal(s.practiceAnswered, 40);
  assert.equal(s.hasNickname, true);
  assert.equal(s.hasOrphans, true);
  assert.ok(s.attempts >= s.answeredQuestions && s.answeredQuestions > 0);
  const empty = guestSummary(null);
  assert.deepEqual(
    { ...empty },
    { meaningful: false, completedLessons: 0, inProgressLessons: 0, answeredQuestions: 0, attempts: 0, practiceSessions: 0, practiceAnswered: 0, tests: 0, games: 0, hasNickname: false, hasOrphans: false }, // games: GĐ 3 (số lượt chơi trò chơi)
  );
});

/* ================= Xác nhận gộp dữ liệu khách ================= */

test('SY16. Gộp khách vào tài khoản: chưa xác nhận → tài khoản không đổi; đã xác nhận → đủ cả hai, gộp lại không nhân đôi', () => {
  const { progress: guest } = migrateV1toV2(sampleV1(), OPTS);
  const guest0 = structuredClone(guest);
  const cloud = { doc: richProgress('ACC'), writes: 0 };
  const dev = { local: structuredClone(cloud.doc) };

  // Chưa xác nhận (không truyền / false / chuỗi 'true') → không có gì để ghi
  for (const opt of [undefined, {}, { confirmed: false }, { confirmed: 'true' }]) {
    const r = mergeGuestIntoAccount(dev.local, guest, opt);
    assert.equal(r.merged, false);
    const plan = planSync(r.progress, cloud.doc);
    assert.equal(plan.pushNeeded, false);
    assert.equal(plan.localChanged, false);
  }

  // Đã xác nhận
  const r = mergeGuestIntoAccount(dev.local, guest, { confirmed: true });
  assert.equal(r.merged, true);
  dev.local = r.progress;
  const plan = syncDevice(dev, cloud, RC);
  assert.equal(plan.pushNeeded, true);
  const accSum = guestSummary(richProgress('ACC'), ORDER);
  const gSum = guestSummary(guest, ORDER);
  const both = guestSummary(cloud.doc, ORDER);
  assert.equal(both.tests, accSum.tests + gSum.tests);
  assert.equal(both.practiceSessions, accSum.practiceSessions + gSum.practiceSessions);
  assert.equal(both.attempts, accSum.attempts + gSum.attempts);
  assert.ok(both.completedLessons >= gSum.completedLessons);

  // Bấm gộp lần nữa (vd. ở thiết bị khác cùng dữ liệu khách) → không nhân đôi, không ghi thêm
  const again = mergeGuestIntoAccount(dev.local, guest, { confirmed: true });
  assert.equal(planSync(again.progress, cloud.doc, RC).pushNeeded, false);
  // Dữ liệu khách không bị sửa
  assert.deepEqual(guest, guest0);
  // Thiết bị thứ hai của tài khoản nhận được dữ liệu đã gộp
  const dev2 = { local: null };
  syncDevice(dev2, cloud);
  same(dev2.local, cloud.doc);
});

/* ================= Dữ liệu lớn & ước lượng dung lượng ================= */

function bigProgress({ attemptsPerQuestion = 10, tests = 30, detailsPerTest = 20, practice = 300 } = {}) {
  const p = createEmptyProgress();
  for (const id of ORDER) {
    const s = SPECS.get(id);
    const L = createEmptyLesson();
    for (const k of SECTION_KEYS) L.sections[k] = { doneAt: NOW };
    L.completedAt = NOW; L.source = 'v2'; L.updatedAt = NOW;
    for (const q of s.questionIds) {
      const attempts = {};
      for (let i = 0; i < attemptsPerQuestion; i++) attempts[`a-${crypto.randomUUID()}`] = { correct: i % 2 === 0, at: NOW + i };
      L.answers[q] = { attempts };
    }
    p.lessons[id] = L;
  }
  for (let i = 0; i < practice; i++) p.practiceSessions.push({ id: `ps-${i}`, kind: 'session', at: NOW + i, items: Array.from({ length: 10 }, (_, k) => ({ lessonId: ORDER[k], correct: k % 2 === 0 })) });
  for (let i = 0; i < tests; i++) {
    p.tests.push({
      id: `kt-${i}`, kindId: 'giua-hk1', title: 'Kiểm tra giữa học kì 1', scopeTitle: 'Chủ đề 1–4', query: 'loai=giua-hk1',
      total: detailsPerTest, correct: 5, score: 5, durationSec: 600, timeLimitSec: 1200, finishedAt: NOW + i,
      details: Array.from({ length: detailsPerTest }, (_, k) => ({ q: { id: `gen-${i}-${k}`, type: 'fill', prompt: 'Số thích hợp điền vào chỗ trống là bao nhiêu?', tokens: ['9', '+', '__BLANK__', '=', '15'], answer: '6', lessonId: 'bai-7' }, response: '6', correct: true })),
    });
  }
  return p;
}

test('SY17. estimateSize: là ƯỚC LƯỢNG, tăng theo dữ liệu, phân mức ok/warn/over', (t) => {
  const e0 = estimateSize(createEmptyProgress());
  assert.equal(e0.isEstimate, true);
  assert.equal(e0.limit, FIRESTORE_DOC_LIMIT);
  assert.equal(e0.level, 'ok');
  assert.equal(e0.estimatedBytes, Object.values(e0.breakdown).reduce((s, x) => s + x, 0) + 1024);
  // tiếng Việt có dấu: tính theo byte UTF-8
  const ascii = estimateSize(act.setNickname(createEmptyProgress(), 'Na', NOW)).estimatedBytes;
  const vn = estimateSize(act.setNickname(createEmptyProgress(), 'Nà', NOW)).estimatedBytes;
  assert.equal(vn - ascii, 1);
  // dữ liệu không hợp lệ → không ném lỗi
  for (const bad of [null, 'abc', 3]) assert.equal(estimateSize(bad).level, 'ok');

  const normal = estimateSize(bigProgress());
  const huge = estimateSize(bigProgress({ tests: 2000 }));
  assert.ok(huge.estimatedBytes > normal.estimatedBytes);
  assert.equal(huge.level, 'over');
  assert.ok(huge.breakdown.tests > huge.breakdown.lessons, 'bài kiểm tra (kèm details) chiếm phần lớn');
  assert.equal(estimateSize(bigProgress(), { limit: normal.estimatedBytes + 1 }).level, 'warn');
  assert.equal(estimateSize(bigProgress(), { limit: normal.estimatedBytes * 10 }).level, 'ok');
  t.diagnostic(`Ước lượng (75 bài xong, mỗi câu 10 lượt thử, 30 bài kiểm tra × 20 câu, 300 lượt luyện tập): ~${Math.round(normal.estimatedBytes / 1024)} KiB = ${(normal.ratio * 100).toFixed(1)}% giới hạn 1 MiB; JSON ${Math.round(normal.jsonBytes / 1024)} KiB`);
  t.diagnostic(`Theo phần (byte): ${JSON.stringify(normal.breakdown)}`);
  t.diagnostic(`2000 bài kiểm tra: ~${Math.round(huge.estimatedBytes / 1024)} KiB → ${huge.level}`);
});

test('SY18. Dữ liệu lớn: đồng bộ hai thiết bị vẫn đúng và hội tụ', (t) => {
  const big = bigProgress({ attemptsPerQuestion: 20 });
  const cloud = { doc: structuredClone(big), writes: 0 };
  const A = { local: structuredClone(big) };
  const B = { local: structuredClone(big) };
  const q = SPECS.get('bai-75').questionIds[0];
  A.local = attempt(A.local, 'bai-75', q, 'A-big', true, NOW + 999);
  B.local = act.saveTestResult(B.local, { id: 'kt-B', finishedAt: NOW + 999, score: 10, details: [] });
  const t0 = performance.now();
  syncDevice(A, cloud, RC);
  syncDevice(B, cloud, RC);
  syncDevice(A, cloud, RC);
  const ms = performance.now() - t0;
  same(A.local, cloud.doc);
  same(B.local, cloud.doc);
  assert.equal(countAttempts(cloud.doc), countAttempts(big) + 1);
  // GĐ 2: gộp giữ 30 bài kiểm tra mới nhất (cùng giới hạn với khi lưu); bài mới của B có mặt
  assert.equal(cloud.doc.tests.length, Math.min(30, big.tests.length + 1));
  assert.ok(cloud.doc.tests.some((x) => x.id === 'kt-B'), 'bài kiểm tra mới của B được đồng bộ');
  assert.equal(planSync(A.local, cloud.doc, RC).pushNeeded, false);
  t.diagnostic(`${countAttempts(big)} lượt thử, 3 lượt đồng bộ: ${Math.round(ms)} ms`);
});
