// GĐ 3 – ghi nhận hoàn thành 8 phần (chỉ ghi nhận, chưa khóa). Chạy: node --test scripts/tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sec from '../../src/domain/sectionProgress.js';
import * as act from '../../src/domain/legacyActions.js';
import { createEmptyProgress, normalizeProgress, toLegacyView, summarizeAnswer, SECTION_KEYS } from '../../src/domain/progressModel.js';
import { mergeProgress } from '../../src/domain/merge.js';
import { createLocalAdapter, V1_KEY, V1_BACKUP_KEY, GUEST_KEY } from '../../src/services/storage.js';
import { SPECS, ADDED, ORDER, sampleV1 } from './fixtures.mjs';

const ID = 'bai-1';
const S = SPECS.get(ID);
let clock = 1_900_000_000_000;
const tick = () => ++clock;
let n = 0;
/** Ghi một câu trả lời như ProgressContext: lượt thử ID riêng → chốt phần tự động. */
const answer = (p, lessonId, qid, correct) => {
  const at = tick();
  return sec.settleSections(act.recordLessonAnswer(p, lessonId, qid, { id: `a-t${++n}`, correct, at }), lessonId, SPECS.get(lessonId), at);
};
const done = (p, id, key) => p.lessons[id]?.sections?.[key]?.doneAt ?? null;

test('S1–S2. Mục tiêu: chỉ mở/đã xem (seen) → chưa xong; bấm "Tiếp tục" → xong', () => {
  let p = createEmptyProgress();
  p = act.visitLesson(p, ID, tick());
  p = act.markSectionSeen(p, ID, 'objectives', tick());
  assert.equal(done(p, ID, 'objectives'), null);
  const t = tick();
  const r = sec.confirmSection(p, ID, 'objectives', S, t);
  assert.equal(r.ok, true);
  assert.equal(done(r.progress, ID, 'objectives'), t);
  assert.equal(r.progress.lessons[ID].completedAt, null); // GĐ 3 không ghi hoàn thành bài
});

test('S3. Khởi động trả lời SAI → đã thực hiện, phần Khởi động xong; lượt thử có ID riêng', () => {
  let p = answer(createEmptyProgress(), ID, S.warmUpIds[0], false);
  const L = p.lessons[ID];
  assert.ok(done(p, ID, 'warmUp'));
  assert.equal(summarizeAnswer(L.answers[S.warmUpIds[0]]).attempted, true);
  assert.equal(summarizeAnswer(L.answers[S.warmUpIds[0]]).lastCorrect, false);
  // làm lại → thêm lượt thử mới, không ghi đè; doneAt không đổi
  const d = done(p, ID, 'warmUp');
  p = answer(p, ID, S.warmUpIds[0], true);
  assert.equal(Object.keys(p.lessons[ID].answers[S.warmUpIds[0]].attempts).length, 2);
  assert.equal(done(p, ID, 'warmUp'), d);
  // Khởi động có câu hỏi → không xác nhận bằng nút
  assert.equal(sec.confirmSection(createEmptyProgress(), ID, 'warmUp', S, tick()).reason, 'not-confirmable');
});

test('S4–S5. Khám phá: thiếu bước → nút không có tác dụng; nhảy thẳng tới bước cuối không tính các bước trước; đủ bước + nút → xong', () => {
  let p = createEmptyProgress();
  p = sec.markDiscoveryStepSeen(p, ID, 0, S, tick());
  p = sec.markDiscoveryStepSeen(p, ID, S.discoverySteps - 1, S, tick()); // nhảy thẳng tới bước cuối
  assert.deepEqual(p.lessons[ID].discoverySeen, [0, S.discoverySteps - 1]);
  let r = sec.confirmSection(p, ID, 'discovery', S, tick());
  assert.deepEqual([r.ok, r.reason], [false, 'criteria-not-met']);
  assert.equal(r.progress, p);
  for (let i = 1; i < S.discoverySteps - 1; i++) p = sec.markDiscoveryStepSeen(p, ID, i, S, tick());
  assert.equal(done(p, ID, 'discovery'), null); // xem đủ nhưng chưa bấm nút → chưa xong
  const t = tick();
  r = sec.confirmSection(p, ID, 'discovery', S, t);
  assert.equal(r.ok, true);
  assert.equal(done(r.progress, ID, 'discovery'), t);
  // xem lại bước cũ: không thay đổi gì
  assert.equal(sec.markDiscoveryStepSeen(r.progress, ID, 2, S, tick()), r.progress);
  // bước không hợp lệ bị bỏ qua
  for (const bad of [-1, S.discoverySteps, 1.5, '1', null]) assert.equal(sec.markDiscoveryStepSeen(r.progress, ID, bad, S, tick()), r.progress);
});

test('S6. Ghi nhớ: chỉ mở/đã xem → chưa xong; bấm "Em đã hiểu" → xong', () => {
  let p = act.markSectionSeen(createEmptyProgress(), ID, 'theory', tick());
  assert.equal(done(p, ID, 'theory'), null);
  const t = tick();
  p = sec.confirmSection(p, ID, 'theory', S, t).progress;
  assert.equal(done(p, ID, 'theory'), t);
});

test('S7–S8. Ví dụ: thiếu một lời giải → chưa xong; đủ → xong; bài 5 cần đủ 5 ví dụ', () => {
  for (const [id, count] of [['bai-1', 4], ['bai-5', 5]]) {
    const spec = SPECS.get(id);
    assert.equal(spec.exampleCount, count, id);
    let p = createEmptyProgress();
    for (let i = 0; i < count - 1; i++) p = sec.markExampleDone(p, id, i, spec, tick());
    assert.equal(done(p, id, 'examples'), null, `${id}: thiếu 1 ví dụ`);
    // ví dụ ngoài phạm vi không được tính (bài 1: chỉ số 4 không tồn tại)
    assert.equal(sec.markExampleDone(p, id, count, spec, tick()), p);
    // mở lại ví dụ đã xem → không thay đổi
    assert.equal(sec.markExampleDone(p, id, 0, spec, tick()), p);
    const t = tick();
    p = sec.markExampleDone(p, id, count - 1, spec, t);
    assert.equal(done(p, id, 'examples'), t, `${id}: đủ ví dụ`);
    assert.deepEqual(p.lessons[id].examplesDone, Array.from({ length: count }, (_, i) => i));
  }
  // bài 5: 4 ví dụ (như bài thường) KHÔNG đủ
  let q = createEmptyProgress();
  for (let i = 0; i < 4; i++) q = sec.markExampleDone(q, 'bai-5', i, SPECS.get('bai-5'), tick());
  assert.equal(done(q, 'bai-5', 'examples'), null);
});

test('S9–S10. Thực hành: còn câu chưa làm → chưa xong; câu SAI vẫn tính đã làm', () => {
  let p = createEmptyProgress();
  const ids = S.practiceIds;
  ids.slice(0, -1).forEach((q, i) => { p = answer(p, ID, q, i % 2 === 0); });
  assert.equal(done(p, ID, 'practice'), null);
  p = answer(p, ID, ids[ids.length - 1], false); // câu cuối làm sai
  assert.ok(done(p, ID, 'practice'));
  assert.equal(summarizeAnswer(p.lessons[ID].answers[ids[ids.length - 1]]).lastCorrect, false);
});

test('S11. Vận dụng: còn câu chưa làm → chưa xong; làm hết (kể cả sai) → xong', () => {
  let p = answer(createEmptyProgress(), ID, S.applicationIds[0], false);
  assert.equal(done(p, ID, 'application'), null);
  p = answer(p, ID, S.applicationIds[1], false);
  assert.ok(done(p, ID, 'application'));
});

test('S12–S13 (cập nhật). SGK: mở SGK chỉ được ghi lại, không tự xong; không mở vẫn xong khi bấm "Hoàn thành bài"', () => {
  let p = createEmptyProgress();
  const q = sec.confirmSection(p, ID, 'textbook', S, tick());
  assert.equal(q.ok, true, 'không cần mở SGK');
  assert.equal(q.progress.lessons[ID].textbookOpenedAt, null);
  assert.ok(done(q.progress, ID, 'textbook'));
  let r;
  const opened = tick();
  p = sec.markTextbookOpened(p, ID, S, opened);
  assert.equal(p.lessons[ID].textbookOpenedAt, opened);
  assert.equal(done(p, ID, 'textbook'), null);
  assert.equal(sec.markTextbookOpened(p, ID, S, tick()), p); // giữ lần mở đầu tiên
  const t = tick();
  r = sec.confirmSection(p, ID, 'textbook', S, t);
  assert.equal(done(r.progress, ID, 'textbook'), t);
});

/** Học đủ 8 phần của một bài (giống học sinh thật, theo đúng thứ tự). */
function learnAll(p, id) {
  const spec = SPECS.get(id);
  p = sec.confirmSection(p, id, 'objectives', spec, tick()).progress;
  for (const q of spec.warmUpIds) p = answer(p, id, q, false);
  for (let i = 0; i < spec.discoverySteps; i++) p = sec.markDiscoveryStepSeen(p, id, i, spec, tick());
  p = sec.confirmSection(p, id, 'discovery', spec, tick()).progress;
  p = sec.confirmSection(p, id, 'theory', spec, tick()).progress;
  for (let i = 0; i < spec.exampleCount; i++) p = sec.markExampleDone(p, id, i, spec, tick());
  for (const q of spec.practiceIds) p = answer(p, id, q, true);
  for (const q of spec.applicationIds) p = answer(p, id, q, false);
  p = sec.markTextbookOpened(p, id, spec, tick());
  return sec.confirmSection(p, id, 'textbook', spec, tick()).progress;
}

test('S14–S15. Lưu → tải lại: tiến độ còn nguyên; mở lại, làm lại, làm sai, bấm lại nút → doneAt không đổi', () => {
  const m = new Map();
  const storage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  const adapter = () => createLocalAdapter({ storage, specs: SPECS, addedIds: ADDED, now: tick, randomId: () => `r${++n}` });
  let p = adapter().load().progress;
  p = learnAll(p, ID);
  const sv = sec.lessonSectionView(p.lessons[ID], S);
  assert.equal(sv.doneCount, 8);
  assert.ok(adapter().save(p));
  const loaded = adapter().load();
  assert.equal(loaded.status, 'already-v2');
  assert.deepEqual(loaded.progress, p);
  const before = structuredClone(loaded.progress.lessons[ID].sections);
  // mở lại bài, xem lại, làm lại (sai), bấm lại mọi nút
  let q = act.visitLesson(loaded.progress, 'bai-2', tick());
  q = act.visitLesson(q, ID, tick());
  for (const k of SECTION_KEYS) q = act.markSectionSeen(q, ID, k, tick());
  for (const key of sec.CONFIRM_SECTIONS) {
    const r = sec.confirmSection(q, ID, key, S, tick());
    assert.deepEqual([r.ok, r.reason], [true, 'already-done'], key);
    assert.equal(r.progress, q);
  }
  for (const qid of S.questionIds) q = answer(q, ID, qid, false);
  for (let i = 0; i < S.exampleCount; i++) q = sec.markExampleDone(q, ID, i, S, tick());
  for (let i = 0; i < S.discoverySteps; i++) q = sec.markDiscoveryStepSeen(q, ID, i, S, tick());
  q = sec.markTextbookOpened(q, ID, S, tick());
  assert.deepEqual(q.lessons[ID].sections, before);
  assert.equal(q.lessons[ID].completedAt, null);
  // dữ liệu đã lưu qua normalizeProgress không đổi
  assert.deepEqual(normalizeProgress(JSON.parse(JSON.stringify(q))), q);
});

test('S16. Dữ liệu v1 nguyên vẹn: ghi nhận GĐ 3 chỉ ghi khoá v2 khách', () => {
  const raw = JSON.stringify(sampleV1());
  const m = new Map([[V1_KEY, raw]]);
  const written = new Set();
  const storage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { written.add(k); m.set(k, String(v)); }, removeItem: (k) => { written.add('xoá ' + k); m.delete(k); } };
  const ad = createLocalAdapter({ storage, specs: SPECS, addedIds: ADDED, now: tick, randomId: () => `r${++n}` });
  let p = ad.load().progress;
  written.clear();
  for (const id of ['bai-1', 'bai-3', 'bai-4', 'bai-5', 'bai-7']) { p = learnAll(p, id); assert.ok(ad.save(p)); }
  assert.deepEqual([...written], [GUEST_KEY]);
  assert.equal(m.get(V1_KEY), raw);
  assert.equal(m.get(V1_BACKUP_KEY), raw);
});

test('S17. Không thay đổi ngoài ý muốn: giao diện v1 (completedLessons, câu trả lời, huy hiệu) giữ nguyên; bài loại A/B/C giữ nguồn và quyền di sản', () => {
  const m = new Map([[V1_KEY, JSON.stringify(sampleV1())]]);
  const storage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  const p0 = createLocalAdapter({ storage, specs: SPECS, addedIds: ADDED, now: tick, randomId: () => `r${++n}` }).load().progress;
  // chỉ các hành động "không phải câu trả lời" của GĐ 3 → dạng v1 không đổi chút nào
  let p = p0;
  for (const id of ['bai-1', 'bai-3', 'bai-4', 'bai-12', 'bai-20']) {
    const spec = SPECS.get(id);
    p = sec.confirmSection(p, id, 'objectives', spec, tick()).progress;
    for (let i = 0; i < spec.discoverySteps; i++) p = sec.markDiscoveryStepSeen(p, id, i, spec, tick());
    p = sec.confirmSection(p, id, 'discovery', spec, tick()).progress;
    p = sec.confirmSection(p, id, 'theory', spec, tick()).progress;
    for (let i = 0; i < spec.exampleCount; i++) p = sec.markExampleDone(p, id, i, spec, tick());
    p = sec.markTextbookOpened(p, id, spec, tick());
    p = sec.confirmSection(p, id, 'textbook', spec, tick()).progress;
  }
  const strip = (v) => { const x = structuredClone(v); for (const a of Object.values(x.lessonActivity)) delete a.seen; return x; };
  const v0 = toLegacyView(p0);
  const v1 = toLegacyView(p);
  assert.deepEqual(strip(v1), strip(v0));
  assert.deepEqual(v1.completedLessons, v0.completedLessons);
  for (const id of Object.keys(p0.lessons)) {
    assert.equal(p.lessons[id].source, p0.lessons[id].source, id);
    assert.equal(p.lessons[id].access, p0.lessons[id].access, id);
    assert.equal(p.lessons[id].completedAt, p0.lessons[id].completedAt, id);
    assert.equal(p.lessons[id].markedAt, p0.lessons[id].markedAt, id);
    assert.deepEqual(p.lessons[id].answers, p0.lessons[id].answers, id);
  }
  // bài mới hoàn toàn (bai-20) không tự có completedAt / markedAt / quyền di sản
  assert.deepEqual([p.lessons['bai-20'].completedAt, p.lessons['bai-20'].markedAt, p.lessons['bai-20'].access], [null, null, null]);
});

test('S18. Câu trả lời v1 (bài loại C) được tính khi học sinh làm tiếp; câu bổ sung Đợt 3–5 bắt buộc như câu thường', () => {
  const m = new Map([[V1_KEY, JSON.stringify(sampleV1())]]);
  const storage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  let p = createLocalAdapter({ storage, specs: SPECS, addedIds: ADDED, now: tick, randomId: () => `r${++n}` }).load().progress;
  // bai-4 (loại C): v1 đã làm mọi câu cũ trừ câu đầu tiên; câu bổ sung b4-p7, b4-p8 chưa làm
  const spec = SPECS.get('bai-4');
  assert.equal(done(p, 'bai-4', 'practice'), null); // chuyển đổi không tạo doneAt
  const missingOld = spec.questionIds.filter((q) => !ADDED.has(q) && !p.lessons['bai-4'].answers[q]);
  for (const q of missingOld) p = answer(p, 'bai-4', q, true);
  assert.equal(done(p, 'bai-4', 'practice'), null, 'còn câu bổ sung chưa làm');
  p = answer(p, 'bai-4', 'b4-p7', false);
  assert.equal(done(p, 'bai-4', 'practice'), null);
  p = answer(p, 'bai-4', 'b4-p8', false);
  assert.ok(done(p, 'bai-4', 'practice'));
  assert.ok(done(p, 'bai-4', 'application'));
  assert.ok(done(p, 'bai-4', 'warmUp'));
});

test('S19. Gộp hai thiết bị: doneAt lấy thời điểm sớm nhất, bước/ví dụ hợp lại, không mất lượt thử', () => {
  let a = createEmptyProgress();
  let b = createEmptyProgress();
  a = sec.confirmSection(a, ID, 'objectives', S, 100).progress;
  b = sec.confirmSection(b, ID, 'objectives', S, 50).progress;
  a = sec.markDiscoveryStepSeen(a, ID, 0, S, 101);
  b = sec.markDiscoveryStepSeen(b, ID, 3, S, 102);
  a = sec.markExampleDone(a, ID, 1, S, 103);
  b = sec.markExampleDone(b, ID, 2, S, 104);
  a = answer(a, ID, S.practiceIds[0], true);
  b = answer(b, ID, S.practiceIds[0], false);
  const mg = mergeProgress(a, b).lessons[ID];
  assert.equal(mg.sections.objectives.doneAt, 50);
  assert.deepEqual(mg.discoverySeen, [0, 3]);
  assert.deepEqual(mg.examplesDone, [1, 2]);
  assert.equal(Object.keys(mg.answers[S.practiceIds[0]].attempts).length, 2);
});

test('S20. Đầu vào không hợp lệ: bài không tồn tại / phần không xác nhận được → không thay đổi, không lỗi', () => {
  const p = createEmptyProgress();
  assert.equal(sec.confirmSection(p, 'bai-999', 'objectives', undefined, 1).progress, p);
  for (const key of ['warmUp', 'examples', 'practice', 'application', 'abc', '__proto__']) {
    const r = sec.confirmSection(p, ID, key, S, 1);
    assert.equal(r.ok, false, key);
    assert.equal(r.progress, p);
  }
  assert.equal(sec.markTextbookOpened(p, 'bai-999', undefined, 1), p);
  assert.equal(sec.settleSections(p, ID, S, 1), p); // chưa có bản ghi bài → không tạo
  assert.equal(ORDER.length, 75);
});
