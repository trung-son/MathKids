// GĐ 4 (điều chỉnh) – 75 bài học tự do; trong bài học lần lượt 8 phần (phần đang học, giới hạn được xem, hoàn thành bài,
// A/B/C/D, đối chiếu câu trả lời v1, gộp, nút Học tiếp). Chạy: node --test scripts/tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import * as seq from '../../src/domain/sequence.js';
import * as act from '../../src/domain/legacyActions.js';
import { reconcileAll, reconcileLessonIfChanged, mergeAndReconcile, lessonStatus, lessonCursor, resumeLessonId } from '../../src/domain/progression.js';
import { createEmptyProgress, toLegacyView, SECTION_KEYS, normalizeProgress } from '../../src/domain/progressModel.js';
import { mergeProgress } from '../../src/domain/merge.js';
import { createLocalAdapter, V1_KEY, V1_BACKUP_KEY, GUEST_KEY } from '../../src/services/storage.js';
import { SPECS, ADDED, ORDER, NOW, sampleV1, emptyV1, ALL_SEEN, oldQuestions, answersFor } from './fixtures.mjs';

let clock = 1_900_000_000_000;
const tick = () => ++clock;
let n = 0;
const nid = () => `a-q${++n}`;
const settle = (p) => reconcileAll(p, SPECS, ORDER, tick());

// Các thao tác giống ProgressContext GĐ 4: hàm có kiểm tra khóa của sequence.js → reconcileAll
const ev = {
  confirm: (p, id, key) => settle(seq.confirmSection(p, id, key, SPECS.get(id), ORDER, tick()).progress),
  answer: (p, id, qid, correct) => settle(seq.recordAttempt(p, id, qid, { id: nid(), correct, at: tick() }, SPECS.get(id), ORDER).progress),
  step: (p, id, i) => seq.markDiscoveryStepSeen(p, id, i, SPECS.get(id), ORDER, tick()).progress,
  example: (p, id, i) => settle(seq.markExampleDone(p, id, i, SPECS.get(id), ORDER, tick()).progress),
  sgk: (p, id) => seq.markTextbookOpened(p, id, SPECS.get(id), ORDER, tick()).progress,
};
/** Học một phần (theo đúng quy trình). */
function learnSection(p, id, key) {
  const s = SPECS.get(id);
  switch (key) {
    case 'objectives': case 'theory': return ev.confirm(p, id, key);
    case 'warmUp': return s.warmUpIds.reduce((q, qid) => ev.answer(q, id, qid, false), p);
    case 'discovery': { for (let i = 0; i < s.discoverySteps; i++) p = ev.step(p, id, i); return ev.confirm(p, id, 'discovery'); }
    case 'examples': { for (let i = 0; i < s.exampleCount; i++) p = ev.example(p, id, i); return p; }
    case 'practice': return s.practiceIds.reduce((q, qid, i) => ev.answer(q, id, qid, i % 2 === 0), p);
    case 'application': return s.applicationIds.reduce((q, qid) => ev.answer(q, id, qid, false), p);
    case 'textbook': return ev.confirm(ev.sgk(p, id), id, 'textbook');
    default: throw new Error(key);
  }
}
const learnAll = (p, id) => SECTION_KEYS.reduce((q, k) => learnSection(q, id, k), p);
const unlocked = (p, id) => seq.isLessonUnlocked(p, ORDER, id);
const st = (p, id) => Object.fromEntries(seq.sectionStates(p, id).map((s) => [s.key, s]));
/** Học sinh cũ (v1 mẫu) đã chuyển đổi qua LocalAdapter, sau đó đối chiếu khi tải như ProgressContext. */
function migrated(v1 = sampleV1()) {
  const m = new Map([[V1_KEY, JSON.stringify(v1)]]);
  const storage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  const ad = createLocalAdapter({ storage, specs: SPECS, addedIds: ADDED, now: tick, randomId: () => `r${++n}` });
  return { p: settle(ad.load().progress), m, ad };
}

test('N1. 75 bài mở tự do; trạng thái bài mới → đang học → hoàn thành; vào bài đúng phần; Học tiếp', () => {
  let p = createEmptyProgress();
  assert.ok(ORDER.every((id) => unlocked(p, id)));
  assert.deepEqual([lessonStatus(p, 'bai-1'), lessonStatus(p, 'bai-30')], ['new', 'new']);
  assert.deepEqual(lessonCursor(p, 'bai-30').start, 0);
  assert.equal(resumeLessonId(p, ORDER), 'bai-1');
  // học thẳng bài 30 (bài 1–29 chưa học): 3 phần đầu → đang học, vào lại ở phần 4
  p = act.visitLesson(p, 'bai-30', tick());
  for (const k of SECTION_KEYS.slice(0, 3)) p = learnSection(p, 'bai-30', k);
  let c = lessonCursor(p, 'bai-30');
  assert.deepEqual([c.start, c.maxIndex, c.doneCount, c.done], [3, 3, 3, false]);
  assert.equal(lessonStatus(p, 'bai-30'), 'in-progress');
  assert.equal(resumeLessonId(p, ORDER), 'bai-30', 'Học tiếp = bài học dở mở gần nhất');
  for (const k of SECTION_KEYS.slice(3)) p = learnSection(p, 'bai-30', k);
  c = lessonCursor(p, 'bai-30');
  assert.deepEqual([c.start, c.maxIndex, c.doneCount, c.done], [0, 7, 8, true], 'đã hoàn thành → vào phần 1 để xem lại, xem được cả 8 phần');
  assert.equal(lessonStatus(p, 'bai-30'), 'done');
  assert.equal(resumeLessonId(p, ORDER), 'bai-1', 'không còn bài học dở → bài đầu tiên chưa hoàn thành');
  // xong hết 75 bài → không còn bài để học tiếp
  let all = p;
  for (const id of ORDER) if (!all.lessons[id]?.completedAt) all = learnAll(all, id);
  assert.equal(resumeLessonId(all, ORDER), null);
});

test('N2. Không nhảy cóc: phần xa nhất được xem = phần chưa hoàn thành đầu tiên; xem lại (tính vị trí) không đổi tiến độ', () => {
  let p = createEmptyProgress();
  for (let i = 0; i < SECTION_KEYS.length; i++) {
    const c = lessonCursor(p, 'bai-5');
    assert.equal(c.start, i, `vào bài ở phần ${i + 1}`);
    assert.equal(c.maxIndex, i, 'không xem được phần sau phần đang học');
    assert.ok(c.states.slice(0, i + 1).every((s) => s.unlocked) && c.states.slice(i + 1).every((s) => !s.unlocked));
    const snap = JSON.stringify(p);
    lessonCursor(p, 'bai-5'); seq.sectionStates(p, 'bai-5'); lessonStatus(p, 'bai-5');
    assert.equal(JSON.stringify(p), snap, 'tính vị trí/xem lại không sửa dữ liệu');
    p = learnSection(p, 'bai-5', SECTION_KEYS[i]);
  }
  assert.ok(p.lessons['bai-5'].completedAt);
});

test('N3. Loại C: giữ quyền di sản (dữ liệu), chưa hoàn thành, đang học; vào bài ở phần 1; loại D: bài mới, mở tự do', () => {
  const { p } = migrated();
  for (const id of ['bai-4', 'bai-6', 'bai-12']) {
    assert.equal(p.lessons[id].access, 'v1-legacy', id);
    assert.equal(p.lessons[id].completedAt, null, id);
    assert.equal(lessonStatus(p, id), 'in-progress', id);
    assert.equal(lessonCursor(p, id).start, 0, id);
  }
  assert.equal(lessonStatus(p, 'bai-7'), 'new'); // D
  assert.ok(unlocked(p, 'bai-7') && unlocked(p, 'bai-13') && unlocked(p, 'bai-5'));
  assert.equal(resumeLessonId(p, ORDER), 'bai-12', 'bài học dở gần nhất trong recentLessons v1 (bài 12)');
  // C chỉ nhờ recentLessons (chỉ mở bài, chưa làm gì): có bản ghi (giữ quyền di sản) nhưng là bài MỚI, không phải đang học
  const w = emptyV1();
  w.recentLessons = [{ lessonId: 'bai-20', at: 1_700_000_000_000 }];
  const q = migrated(w).p;
  assert.equal(q.lessons['bai-20'].access, 'v1-legacy');
  assert.equal(lessonStatus(q, 'bai-20'), 'new');
  assert.equal(resumeLessonId(q, ORDER), 'bai-1', 'không có bài học dở → bài đầu tiên chưa hoàn thành');
});

test('Q8–Q9. Loại A, B được công nhận hoàn thành (giữ nguồn và thời điểm), coi như xong cả 8 phần, không có doneAt giả', () => {
  const v1 = sampleV1();
  const { p } = migrated(v1);
  for (const [id, src] of [['bai-1', 'v1-marked'], ['bai-2', 'v1-marked'], ['bai-40', 'v1-marked'], ['bai-3', 'v1-proven'], ['bai-9', 'v1-proven']]) {
    const L = p.lessons[id];
    assert.equal(L.source, src, id);
    assert.ok(L.completedAt, id);
    assert.deepEqual(L.sections, {}, `${id}: không có doneAt giả`);
    assert.equal(lessonStatus(p, id), 'done');
    assert.ok(Object.values(st(p, id)).every((s) => s.done && s.unlocked && !s.current), id);
    const c = lessonCursor(p, id);
    assert.deepEqual([c.start, c.maxIndex, c.doneCount, c.done], [0, 7, 8, true], `${id}: hiển thị đủ 8 phần hoàn thành, vào phần 1 để xem lại`);
  }
  assert.equal(p.lessons['bai-1'].completedAt, v1.completedLessons['bai-1']); // A: thời điểm v1
  // giao diện: completedLessons = A ∪ B
  assert.deepEqual(Object.keys(toLegacyView(p).completedLessons).sort(), ['bai-1', 'bai-2', 'bai-3', 'bai-40', 'bai-9']);
});

test('Q12–Q15. Phần đầu luôn mở; phần sau khóa tới khi phần trước xong; xong thì mở; phần đã mở vào lại được', () => {
  let p = createEmptyProgress();
  let s = st(p, 'bai-1');
  assert.equal(s.objectives.unlocked, true);
  assert.equal(s.objectives.current, true);
  assert.ok(SECTION_KEYS.slice(1).every((k) => !s[k].unlocked));
  // làm thử phần khóa → bị từ chối, không ghi gì
  assert.equal(seq.confirmSection(p, 'bai-1', 'theory', SPECS.get('bai-1'), ORDER, tick()).reason, 'section-locked');
  assert.equal(seq.markExampleDone(p, 'bai-1', 0, SPECS.get('bai-1'), ORDER, tick()).reason, 'section-locked');
  assert.equal(seq.markTextbookOpened(p, 'bai-1', SPECS.get('bai-1'), ORDER, tick()).reason, 'section-locked');
  for (let i = 0; i < SECTION_KEYS.length; i++) {
    const key = SECTION_KEYS[i];
    s = st(p, 'bai-1');
    assert.equal(s[key].current, true, `${key} là phần đang học`);
    if (i + 1 < SECTION_KEYS.length) assert.equal(s[SECTION_KEYS[i + 1]].unlocked, false, `${SECTION_KEYS[i + 1]} còn khóa`);
    p = learnSection(p, 'bai-1', key);
    s = st(p, 'bai-1');
    assert.equal(s[key].done, true);
    if (i + 1 < SECTION_KEYS.length) assert.equal(s[SECTION_KEYS[i + 1]].unlocked, true, `${SECTION_KEYS[i + 1]} mở`);
    // các phần đã mở vẫn mở
    assert.ok(SECTION_KEYS.slice(0, i + 1).every((k) => s[k].unlocked));
  }
});

test('Q19–Q21. Đủ 8 phần → tự hoàn thành; completedAt không bị ghi đè; mở lại/làm lại không mất tiến độ', () => {
  let p = learnAll(createEmptyProgress(), 'bai-1');
  const L = structuredClone(p.lessons['bai-1']);
  assert.ok(L.completedAt);
  assert.equal(Object.keys(L.sections).length, 8);
  // đối chiếu lại nhiều lần, làm lại câu (sai), xem lại → không đổi completedAt / doneAt
  for (let i = 0; i < 3; i++) assert.equal(settle(p), p);
  p = ev.answer(p, 'bai-1', SPECS.get('bai-1').practiceIds[0], false);
  p = ev.example(p, 'bai-1', 0);
  p = ev.confirm(p, 'bai-1', 'theory');
  assert.equal(p.lessons['bai-1'].completedAt, L.completedAt);
  assert.deepEqual(p.lessons['bai-1'].sections, L.sections);
  // gộp với bản có completedAt muộn hơn → giữ thời điểm sớm nhất
  const later = structuredClone(p);
  later.lessons['bai-1'].completedAt = L.completedAt + 999;
  assert.equal(mergeAndReconcile(p, later, SPECS, ORDER, tick()).lessons['bai-1'].completedAt, L.completedAt);
});

test('Q19b. Không tạo completedAt giả: thiếu 1 phần thì không hoàn thành; dữ liệu GĐ 3 đủ 8 phần → hoàn thành khi đối chiếu', () => {
  let p = createEmptyProgress();
  for (const k of SECTION_KEYS.slice(0, 7)) p = learnSection(p, 'bai-1', k);
  assert.equal(settle(p).lessons['bai-1'].completedAt, null);
  assert.equal(reconcileLessonIfChanged(p, 'bai-1', SPECS.get('bai-1'), ORDER, tick()), p);
  // Tải lại dữ liệu: bài 2–4 đã đủ 8 phần (ghi ở GĐ 3) nhưng chưa ghi hoàn thành → một lượt đối chiếu hoàn thành cả 3;
  // bài 5 mới xong 1 phần → không hoàn thành
  const full = Object.fromEntries(SECTION_KEYS.map((k) => [k, { doneAt: 5 }]));
  const chain = normalizeProgress({ lessons: { 'bai-2': { sections: full }, 'bai-3': { sections: full }, 'bai-4': { sections: full }, 'bai-5': { sections: { objectives: { doneAt: 5 } } } } });
  const once = reconcileAll(chain, SPECS, ORDER, tick());
  assert.deepEqual(['bai-2', 'bai-3', 'bai-4', 'bai-5'].map((id) => !!once.lessons[id].completedAt), [true, true, true, false]);
  assert.ok(['bai-2', 'bai-3', 'bai-4'].every((id) => once.lessons[id].source === 'v2'));
  assert.equal(lessonStatus(once, 'bai-5'), 'in-progress');
  assert.equal(lessonCursor(once, 'bai-5').start, 1);
});

test('Q22. Đối chiếu câu trả lời v1 khi học tới phần tự động: không cần làm lại, không tạo lượt thử giả; mở bài không tự xong phần', () => {
  let { p } = migrated();
  // bai-12 (C): v1 đã làm mọi câu, đã "xem" mọi phần trừ SGK
  const before = structuredClone(p.lessons['bai-12'].answers);
  p = settle(p); // mở bài
  let s = st(p, 'bai-12');
  assert.equal(s.objectives.done, false, 'mở bài/seen v1 không làm xong Mục tiêu');
  assert.equal(s.warmUp.done, false, 'chưa tới phần Khởi động');
  p = ev.confirm(p, 'bai-12', 'objectives');
  s = st(p, 'bai-12');
  assert.equal(s.warmUp.done, true, 'câu khởi động v1 được tính ngay');
  assert.equal(s.discovery.current, true);
  for (const k of ['discovery', 'theory', 'examples']) p = learnSection(p, 'bai-12', k);
  s = st(p, 'bai-12');
  assert.equal(s.practice.done, true, 'Thực hành v1 đủ câu → tự xong');
  assert.equal(s.application.done, true, 'Vận dụng v1 đủ câu → tự xong');
  assert.equal(s.textbook.current, true);
  assert.deepEqual(p.lessons['bai-12'].answers, before, 'không thêm lượt thử nào');
  assert.ok(Object.values(p.lessons['bai-12'].answers).every((e) => Object.keys(e.attempts).every((aid) => aid.startsWith('v1:'))));
  p = learnSection(p, 'bai-12', 'textbook');
  assert.ok(p.lessons['bai-12'].completedAt);
  // bai-4 (C): thiếu câu khởi động trong v1 → phải làm câu đó
  p = ev.confirm(p, 'bai-4', 'objectives');
  assert.equal(st(p, 'bai-4').warmUp.done, false);
});

test('Q23. 17 câu bổ sung: không dùng để phân loại B; nhưng Thực hành v2 cần làm đủ câu hiện tại (kể cả câu bổ sung)', () => {
  assert.equal(ADDED.size, 17);
  // bai-9 (B) dù câu bổ sung chưa làm/làm sai; bài loại A/B có câu bổ sung chưa làm vẫn hoàn thành
  const v = emptyV1();
  v.lessonActivity['bai-4'] = { seen: { ...ALL_SEEN }, answers: answersFor(oldQuestions('bai-4')) }; // đủ câu cũ, thiếu b4-p7, b4-p8
  v.lessonActivity['bai-13'] = { seen: { ...ALL_SEEN }, answers: answersFor(['b13-p7', 'b13-p8']) }; // chỉ có câu bổ sung
  let { p } = migrated(v);
  assert.equal(p.lessons['bai-4'].source, 'v1-proven');
  assert.equal(p.lessons['bai-13'].completedAt, null);
  assert.equal(p.lessons['bai-13'].access, 'v1-legacy');
  // bai-13 (C): đi tới Thực hành – có câu bổ sung (v1) nhưng thiếu câu cũ → chưa xong
  for (const k of ['objectives', 'warmUp', 'discovery', 'theory', 'examples']) p = learnSection(p, 'bai-13', k);
  assert.equal(st(p, 'bai-13').practice.done, false);
  // bai-5 (sau bai-4 loại B) mở theo luật tuần tự
  assert.equal(unlocked(p, 'bai-5'), true);
  // bai-2 (C: thiếu "đã xem" SGK) đã làm đủ câu CŨ; câu bổ sung b2-p8 chưa làm → Thực hành chưa xong cho tới khi làm b2-p8
  const w = emptyV1();
  w.lessonActivity['bai-2'] = { seen: { ...ALL_SEEN, textbook: undefined }, answers: answersFor(oldQuestions('bai-2')) };
  let q = migrated(w).p;
  assert.equal(q.lessons['bai-2'].access, 'v1-legacy');
  assert.equal(q.lessons['bai-2'].completedAt, null);
  for (const k of ['objectives', 'warmUp', 'discovery', 'theory', 'examples']) q = learnSection(q, 'bai-2', k);
  assert.equal(st(q, 'bai-2').warmUp.done, true);
  assert.equal(st(q, 'bai-2').practice.done, false, 'còn câu bổ sung b2-p8');
  assert.equal(st(q, 'bai-2').practice.current, true);
  q = ev.answer(q, 'bai-2', 'b2-p8', false);
  assert.equal(st(q, 'bai-2').practice.done, true);
  assert.equal(st(q, 'bai-2').application.done, true);
});

test('Q24. Gộp hai chiều không mất quyền di sản; gộp xong đối chiếu lại (hoàn thành bài đủ 8 phần ở hai thiết bị)', () => {
  const { p: guest } = migrated();
  const acct = createEmptyProgress();
  for (const [a, b] of [[guest, acct], [acct, guest]]) {
    const m = mergeAndReconcile(a, b, SPECS, ORDER, tick());
    for (const id of ['bai-4', 'bai-6', 'bai-12', 'bai-1', 'bai-3']) assert.equal(m.lessons[id].access, 'v1-legacy', id);
    assert.deepEqual(Object.keys(toLegacyView(m).completedLessons).sort(), ['bai-1', 'bai-2', 'bai-3', 'bai-40', 'bai-9']);
  }
  // thiết bị A học 4 phần đầu bài 1, thiết bị B học 4 phần sau (dữ liệu GĐ 3) → gộp → đủ 8 phần → hoàn thành
  let a = createEmptyProgress();
  for (const k of SECTION_KEYS.slice(0, 4)) a = learnSection(a, 'bai-1', k);
  const b = normalizeProgress({ lessons: { 'bai-1': { sections: Object.fromEntries(SECTION_KEYS.slice(4).map((k) => [k, { doneAt: 7 }])) } } });
  assert.equal(mergeProgress(a, b).lessons['bai-1'].completedAt, null);
  const m = mergeAndReconcile(a, b, SPECS, ORDER, tick());
  assert.ok(m.lessons['bai-1'].completedAt);
  assert.equal(unlocked(m, 'bai-2'), true);
});

test('Q28. Dữ liệu v1 và bản sao lưu không đổi sau khi học tuần tự nhiều bài; chỉ ghi khoá v2 khách', () => {
  const v1 = sampleV1();
  const raw = JSON.stringify(v1);
  const { m, ad } = migrated(v1);
  let p = settle(ad.load().progress);
  for (const id of ['bai-12', 'bai-4', 'bai-5']) { p = learnAll(p, id); assert.ok(ad.save(p)); }
  assert.ok(p.lessons['bai-5'].completedAt);
  assert.equal(m.get(V1_KEY), raw);
  assert.equal(m.get(V1_BACKUP_KEY), raw);
  assert.deepEqual(JSON.parse(m.get(GUEST_KEY)), p);
});

test('Q-đối chiếu. reconcileLessonIfChanged/reconcileAll không đổi gì → trả về đúng đối tượng cũ (không ghi thừa); 75 bài học tuần tự', () => {
  const p0 = createEmptyProgress();
  assert.equal(settle(p0), p0);
  const { p } = migrated();
  assert.equal(settle(p), p);
  let q = createEmptyProgress();
  for (const id of ORDER) {
    assert.equal(lessonStatus(q, id), 'new', id);
    q = learnAll(q, id);
    assert.equal(lessonStatus(q, id), 'done', id);
  }
  assert.equal(seq.nextLessonId(q, ORDER), null);
  assert.equal(Object.keys(toLegacyView(q).completedLessons).length, 75);
  assert.equal(NOW > 0, true);
});
