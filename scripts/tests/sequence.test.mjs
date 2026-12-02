// Kiểm thử luật học tuần tự (GĐ 1). Chạy: node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isLessonUnlocked, nextLessonId, sectionStates, currentSectionKey, reconcileLesson,
  confirmSection, recordAttempt, markDiscoveryStepSeen, markExampleDone, markTextbookOpened,
} from '../../src/domain/sequence.js';
import { createEmptyProgress, summarizeAnswer, SECTION_KEYS } from '../../src/domain/progressModel.js';
import { migrateV1toV2 } from '../../src/domain/migrate.js';
import { ORDER, SPECS, OPTS, NOW, ALL_SEEN, emptyV1, oldQuestions, answersFor } from './fixtures.mjs';

let seq = 0;
const att = (correct, at = NOW + ++seq) => ({ id: `t-${seq}`, correct, at });
const spec = (id) => SPECS.get(id);
const must = (r) => { assert.equal(r.ok, true, r.reason); return r.progress; };

/** Học trọn một bài theo đúng luật mới, có câu trả lời sai xen kẽ. */
function studyLesson(p, id, t0 = NOW) {
  const s = spec(id);
  let t = t0;
  p = must(confirmSection(p, id, 'objectives', s, ORDER, ++t));
  for (const q of s.warmUpIds) p = must(recordAttempt(p, id, q, att(false, ++t), s, ORDER));
  for (let i = 0; i < s.discoverySteps; i++) p = must(markDiscoveryStepSeen(p, id, i, s, ORDER, ++t));
  p = must(confirmSection(p, id, 'discovery', s, ORDER, ++t));
  p = must(confirmSection(p, id, 'theory', s, ORDER, ++t));
  for (let i = 0; i < s.exampleCount; i++) p = must(markExampleDone(p, id, i, s, ORDER, ++t));
  s.practiceIds.forEach((q, i) => { p = must(recordAttempt(p, id, q, att(i % 2 === 0, ++t), s, ORDER)); });
  for (const q of s.applicationIds) p = must(recordAttempt(p, id, q, att(false, ++t), s, ORDER));
  p = must(markTextbookOpened(p, id, s, ORDER, ++t));
  p = must(confirmSection(p, id, 'textbook', s, ORDER, ++t));
  return p;
}

test('17 (điều chỉnh). Cả 75 bài đều mở tự do; bài không có trong chương trình thì không; nextLessonId = bài đầu tiên chưa hoàn thành', () => {
  let p = createEmptyProgress();
  assert.ok(ORDER.every((id) => isLessonUnlocked(p, ORDER, id)));
  assert.equal(isLessonUnlocked(p, ORDER, 'khong-co'), false);
  assert.equal(nextLessonId(p, ORDER), 'bai-1');
  p = studyLesson(p, 'bai-1');
  assert.equal(nextLessonId(p, ORDER), 'bai-2');
  // học thẳng bài 30 khi bài 2–29 chưa học: vẫn học và hoàn thành được
  p = studyLesson(p, 'bai-30', NOW + 500);
  assert.equal(p.lessons['bai-30'].source, 'v2');
  assert.equal(nextLessonId(p, ORDER), 'bai-2');
});

test('18 (điều chỉnh). Quyền di sản vẫn được giữ trong dữ liệu nhưng không còn quyết định mở bài', () => {
  const v = emptyV1();
  v.completedLessons['bai-40'] = 1_700_000_900_000; // A, không theo thứ tự
  v.lessonActivity['bai-6'] = { seen: { objectives: true }, answers: {} }; // C
  const p = migrateV1toV2(v, OPTS).progress;
  assert.equal(p.lessons['bai-6'].access, 'v1-legacy');
  for (const id of ['bai-40', 'bai-41', 'bai-42', 'bai-6', 'bai-7', 'bai-5']) assert.equal(isLessonUnlocked(p, ORDER, id), true, id);
  assert.equal(nextLessonId(p, ORDER), 'bai-1');
});

test('18b (điều chỉnh). Hoàn thành bài khác không làm mất quyền di sản; bài loại C học tiếp và hoàn thành được', () => {
  const v = emptyV1();
  v.lessonActivity['bai-2'] = { seen: { objectives: true }, answers: {} }; // C
  let p = migrateV1toV2(v, OPTS).progress;
  p = studyLesson(p, 'bai-1');
  assert.equal(p.lessons['bai-2'].access, 'v1-legacy');
  p = studyLesson(p, 'bai-2', NOW + 1000);
  assert.equal(p.lessons['bai-2'].access, 'v1-legacy');
  assert.equal(p.lessons['bai-2'].source, 'v2');
});

test('19. Phần mở theo thứ tự; phần đang học đúng; bài đã hoàn thành mở mọi phần', () => {
  let p = createEmptyProgress();
  const s = spec('bai-1');
  assert.deepEqual(sectionStates(p, 'bai-1').map((x) => x.unlocked), [true, false, false, false, false, false, false, false]);
  assert.equal(currentSectionKey(p, 'bai-1'), 'objectives');
  p = must(confirmSection(p, 'bai-1', 'objectives', s, ORDER, NOW));
  assert.equal(currentSectionKey(p, 'bai-1'), 'warmUp');
  assert.equal(sectionStates(p, 'bai-1')[2].unlocked, false);
  const v = emptyV1();
  v.completedLessons['bai-1'] = 1;
  const done = migrateV1toV2(v, OPTS).progress;
  assert.ok(sectionStates(done, 'bai-1').every((x) => x.unlocked && x.done));
  assert.equal(currentSectionKey(done, 'bai-1'), null);
});

test('19b. Không bỏ qua được: xác nhận/ghi nhận ở phần chưa mở đều bị từ chối (bài thì luôn mở)', () => {
  const p = createEmptyProgress();
  const s = spec('bai-1');
  assert.equal(confirmSection(p, 'bai-1', 'theory', s, ORDER, NOW).reason, 'section-locked');
  assert.equal(confirmSection(p, 'bai-1', 'textbook', s, ORDER, NOW).reason, 'section-locked');
  assert.equal(markTextbookOpened(p, 'bai-1', s, ORDER, NOW).reason, 'section-locked');
  assert.equal(markDiscoveryStepSeen(p, 'bai-1', 0, s, ORDER, NOW).reason, 'section-locked');
  assert.equal(markExampleDone(p, 'bai-1', 0, s, ORDER, NOW).reason, 'section-locked');
  // bài khác (chưa học bài trước) vẫn ghi được – phần đầu luôn mở; phần chưa mở vẫn bị từ chối
  assert.equal(confirmSection(p, 'bai-2', 'objectives', spec('bai-2'), ORDER, NOW).ok, true);
  assert.equal(confirmSection(p, 'bai-2', 'theory', spec('bai-2'), ORDER, NOW).reason, 'section-locked');
  // bài không có trong chương trình (vd. bai-99) → mọi ghi nhận bị từ chối, kể cả khi đưa thông số của một bài thật
  assert.equal(recordAttempt(p, 'bai-99', s.questionIds[0], att(true), s, ORDER).reason, 'lesson-locked');
  assert.equal(confirmSection(p, 'bai-99', 'objectives', s, ORDER, NOW).reason, 'lesson-locked');
  assert.equal(markDiscoveryStepSeen(p, 'bai-99', 0, s, ORDER, NOW).reason, 'lesson-locked');
  assert.equal(isLessonUnlocked(p, ORDER, 'bai-99'), false);
  // phần tự động không hoàn thành bằng nút
  let q = must(confirmSection(p, 'bai-1', 'objectives', s, ORDER, NOW));
  assert.equal(confirmSection(q, 'bai-1', 'warmUp', s, ORDER, NOW).reason, 'not-confirmable');
  // câu không thuộc bài
  assert.equal(recordAttempt(q, 'bai-1', 'cau-la', att(true), s, ORDER).reason, 'unknown-question');
  // bước khám phá ngoài phạm vi
  q = must(recordAttempt(q, 'bai-1', s.warmUpIds[0], att(true), s, ORDER));
  assert.equal(markDiscoveryStepSeen(q, 'bai-1', 99, s, ORDER, NOW).reason, 'invalid-step');
  // dữ liệu gốc không bị sửa (hàm thuần)
  assert.deepEqual(p, createEmptyProgress());
});

test('20. Điều kiện từng phần: khám phá cần đủ bước; SGK KHÔNG cần mở (chỉ bấm Hoàn thành bài); sai vẫn là đã thử; bài 5 cần đủ 5 ví dụ', () => {
  let p = createEmptyProgress();
  const s = spec('bai-1');
  p = must(confirmSection(p, 'bai-1', 'objectives', s, ORDER, NOW));
  p = must(recordAttempt(p, 'bai-1', s.warmUpIds[0], att(false), s, ORDER)); // sai vẫn hoàn thành Khởi động
  assert.equal(currentSectionKey(p, 'bai-1'), 'discovery');
  for (let i = 0; i < s.discoverySteps - 1; i++) p = must(markDiscoveryStepSeen(p, 'bai-1', i, s, ORDER, NOW));
  assert.equal(confirmSection(p, 'bai-1', 'discovery', s, ORDER, NOW).reason, 'criteria-not-met');
  p = must(markDiscoveryStepSeen(p, 'bai-1', s.discoverySteps - 1, s, ORDER, NOW));
  p = must(confirmSection(p, 'bai-1', 'discovery', s, ORDER, NOW));
  p = must(confirmSection(p, 'bai-1', 'theory', s, ORDER, NOW));
  for (let i = 0; i < s.exampleCount - 1; i++) p = must(markExampleDone(p, 'bai-1', i, s, ORDER, NOW));
  assert.equal(currentSectionKey(p, 'bai-1'), 'examples');
  p = must(markExampleDone(p, 'bai-1', s.exampleCount - 1, s, ORDER, NOW));
  assert.equal(currentSectionKey(p, 'bai-1'), 'practice');
  s.practiceIds.slice(0, -1).forEach((q) => { p = must(recordAttempt(p, 'bai-1', q, att(false), s, ORDER)); });
  assert.equal(currentSectionKey(p, 'bai-1'), 'practice');
  p = must(recordAttempt(p, 'bai-1', s.practiceIds.at(-1), att(false), s, ORDER)); // toàn bộ SAI vẫn xong Thực hành
  assert.equal(currentSectionKey(p, 'bai-1'), 'application');
  for (const q of s.applicationIds) p = must(recordAttempt(p, 'bai-1', q, att(false), s, ORDER));
  assert.equal(currentSectionKey(p, 'bai-1'), 'textbook');
  // Mở SGK chỉ được ghi lại – KHÔNG tự hoàn thành phần SGK hay bài
  const opened = must(markTextbookOpened(p, 'bai-1', s, ORDER, NOW));
  assert.equal(opened.lessons['bai-1'].sections.textbook, undefined);
  assert.equal(opened.lessons['bai-1'].completedAt, null);
  // Không mở SGK vẫn hoàn thành được: chỉ cần bấm "Hoàn thành bài"
  assert.equal(p.lessons['bai-1'].textbookOpenedAt, null);
  p = must(confirmSection(p, 'bai-1', 'textbook', s, ORDER, NOW + 50));
  assert.equal(p.lessons['bai-1'].textbookOpenedAt, null);
  assert.equal(p.lessons['bai-1'].completedAt, NOW + 50);
  // Bài 5 có 5 ví dụ
  assert.equal(spec('bai-5').exampleCount, 5);
  let q5 = createEmptyProgress();
  for (const id of ['bai-1', 'bai-2', 'bai-3', 'bai-4']) q5 = studyLesson(q5, id);
  const s5 = spec('bai-5');
  q5 = must(confirmSection(q5, 'bai-5', 'objectives', s5, ORDER, NOW));
  q5 = must(recordAttempt(q5, 'bai-5', s5.warmUpIds[0], att(true), s5, ORDER));
  for (let i = 0; i < s5.discoverySteps; i++) q5 = must(markDiscoveryStepSeen(q5, 'bai-5', i, s5, ORDER, NOW));
  q5 = must(confirmSection(q5, 'bai-5', 'discovery', s5, ORDER, NOW));
  q5 = must(confirmSection(q5, 'bai-5', 'theory', s5, ORDER, NOW));
  for (let i = 0; i < 4; i++) q5 = must(markExampleDone(q5, 'bai-5', i, s5, ORDER, NOW));
  assert.equal(currentSectionKey(q5, 'bai-5'), 'examples');
  q5 = must(markExampleDone(q5, 'bai-5', 4, s5, ORDER, NOW));
  assert.equal(currentSectionKey(q5, 'bai-5'), 'practice');
});

test('21. Đủ 8 phần → tự hoàn thành; câu bổ sung về sau không mở lại phần/bài đã xong', () => {
  let p = studyLesson(createEmptyProgress(), 'bai-1');
  const L = p.lessons['bai-1'];
  assert.ok(L.completedAt);
  assert.equal(L.source, 'v2');
  assert.ok(SECTION_KEYS.every((k) => L.sections[k]?.doneAt));
  // giả lập bài được bổ sung thêm 1 câu Thực hành
  const s2 = { ...spec('bai-1'), practiceIds: [...spec('bai-1').practiceIds, 'cau-bo-sung'], questionIds: [...spec('bai-1').questionIds, 'cau-bo-sung'] };
  const after = reconcileLesson(p, 'bai-1', s2, ORDER, NOW + 9999);
  assert.deepEqual(after.lessons['bai-1'], L);
  assert.ok(sectionStates(after, 'bai-1').every((x) => x.done));
  assert.equal(isLessonUnlocked(after, ORDER, 'bai-2'), true);
  // câu bổ sung vẫn làm được và được ghi lại, không đổi completedAt
  p = must(recordAttempt(after, 'bai-1', 'cau-bo-sung', att(true), s2, ORDER));
  assert.equal(p.lessons['bai-1'].completedAt, L.completedAt);
  // bài CHƯA xong mà có câu bổ sung trong phần đang học → phải thử câu đó mới xong phần
  let q = createEmptyProgress();
  const s3 = { ...spec('bai-1'), warmUpIds: [...spec('bai-1').warmUpIds, 'cau-moi'], questionIds: [...spec('bai-1').questionIds, 'cau-moi'] };
  q = must(confirmSection(q, 'bai-1', 'objectives', s3, ORDER, NOW));
  q = must(recordAttempt(q, 'bai-1', s3.warmUpIds[0], att(true), s3, ORDER));
  assert.equal(currentSectionKey(q, 'bai-1'), 'warmUp');
  q = must(recordAttempt(q, 'bai-1', 'cau-moi', att(false), s3, ORDER));
  assert.equal(currentSectionKey(q, 'bai-1'), 'discovery');
});

test('21b. Bài loại C: câu trả lời v1 được tính khi học tới phần Thực hành/Vận dụng', () => {
  const v = emptyV1();
  v.lessonActivity['bai-1'] = { seen: { objectives: true }, answers: answersFor(oldQuestions('bai-1')) };
  let p = migrateV1toV2(v, OPTS).progress;
  const s = spec('bai-1');
  assert.equal(p.lessons['bai-1'].completedAt, null);
  p = must(confirmSection(p, 'bai-1', 'objectives', s, ORDER, NOW));
  assert.equal(currentSectionKey(p, 'bai-1'), 'discovery'); // Khởi động xong nhờ câu v1
  for (let i = 0; i < s.discoverySteps; i++) p = must(markDiscoveryStepSeen(p, 'bai-1', i, s, ORDER, NOW));
  p = must(confirmSection(p, 'bai-1', 'discovery', s, ORDER, NOW));
  p = must(confirmSection(p, 'bai-1', 'theory', s, ORDER, NOW));
  for (let i = 0; i < s.exampleCount; i++) p = must(markExampleDone(p, 'bai-1', i, s, ORDER, NOW));
  // bài 1 có 1 câu bổ sung (b1-p8) chưa làm trong v1 → Thực hành chờ câu đó
  assert.equal(currentSectionKey(p, 'bai-1'), 'practice');
  p = must(recordAttempt(p, 'bai-1', 'b1-p8', att(false), s, ORDER));
  assert.equal(currentSectionKey(p, 'bai-1'), 'textbook'); // Vận dụng xong nhờ câu v1
});

test('22. completedAt không bao giờ bị gỡ hay đổi bởi bất kỳ thao tác nào', () => {
  let p = studyLesson(createEmptyProgress(), 'bai-1');
  const t = p.lessons['bai-1'].completedAt;
  const s = spec('bai-1');
  const ops = [
    (x) => confirmSection(x, 'bai-1', 'objectives', s, ORDER, NOW + 1e6),
    (x) => confirmSection(x, 'bai-1', 'textbook', s, ORDER, NOW + 1e6),
    (x) => recordAttempt(x, 'bai-1', s.practiceIds[0], att(false, NOW + 1e6), s, ORDER),
    (x) => markExampleDone(x, 'bai-1', 0, s, ORDER, NOW + 1e6),
    (x) => markDiscoveryStepSeen(x, 'bai-1', 0, s, ORDER, NOW + 1e6),
    (x) => markTextbookOpened(x, 'bai-1', s, ORDER, NOW + 1e6),
    (x) => ({ progress: reconcileLesson(x, 'bai-1', s, ORDER, NOW + 1e6), ok: true }),
  ];
  for (const op of ops) {
    p = op(p).progress;
    assert.equal(p.lessons['bai-1'].completedAt, t);
    assert.equal(p.lessons['bai-1'].source, 'v2');
  }
  // lượt thử trùng ID không bị ghi đôi
  const once = recordAttempt(p, 'bai-1', s.practiceIds[1], { id: 'dup', correct: true, at: NOW }, s, ORDER).progress;
  const twice = recordAttempt(once, 'bai-1', s.practiceIds[1], { id: 'dup', correct: false, at: NOW + 1 }, s, ORDER);
  assert.equal(twice.reason, 'duplicate-attempt');
  assert.equal(summarizeAnswer(twice.progress.lessons['bai-1'].answers[s.practiceIds[1]]).count, 2); // 1 lượt khi học + 'dup'
});

test('22b (điều chỉnh). Học lần lượt 75 bài: mọi bài luôn mở; nextLessonId là bài đầu tiên chưa hoàn thành; xong hết → null', () => {
  let p = createEmptyProgress();
  for (let i = 0; i < ORDER.length; i++) {
    assert.equal(nextLessonId(p, ORDER), ORDER[i]);
    if (i + 1 < ORDER.length) assert.equal(isLessonUnlocked(p, ORDER, ORDER[i + 1]), true);
    p = studyLesson(p, ORDER[i], NOW + i * 100);
  }
  assert.equal(nextLessonId(p, ORDER), null);
  assert.ok(ORDER.every((id) => p.lessons[id].completedAt && p.lessons[id].source === 'v2'));
});
