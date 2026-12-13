// GĐ 1.1 – Phần 5 "Ví dụ minh hoạ": xem lời giải KHÔNG còn bắt buộc để đi tiếp.
// Bỏ qua → bấm "Tiếp tục" hoàn thành phần (chỉ ghi doneAt); ví dụ chỉ được ghi "đã xem lời giải" khi thật sự mở hết.
// Mở hết lời giải vẫn tự hoàn thành phần như trước. Chạy: node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  confirmSection, recordAttempt, markDiscoveryStepSeen, markExampleDone, currentSectionKey, sectionStates,
} from '../../src/domain/sequence.js';
import { createEmptyProgress, normalizeProgress } from '../../src/domain/progressModel.js';
import { lessonCursor, lessonStatus, reconcileAll, resumeLessonId } from '../../src/domain/progression.js';
import { mergeProgress } from '../../src/domain/merge.js';
import { ORDER, SPECS, NOW } from './fixtures.mjs';

let seq = 0;
const att = (correct, at) => ({ id: `ex-${++seq}`, correct, at });
const must = (r) => { assert.equal(r.ok, true, r.reason); return r.progress; };
const spec = (id) => SPECS.get(id);

/** Học bài tới ngay trước phần Ví dụ (Mục tiêu, Khởi động, Khám phá, Ghi nhớ đã xong). */
function upToExamples(p, id, t0 = NOW) {
  const s = spec(id);
  let t = t0;
  p = must(confirmSection(p, id, 'objectives', s, ORDER, ++t));
  for (const q of s.warmUpIds) p = must(recordAttempt(p, id, q, att(false, ++t), s, ORDER));
  for (let i = 0; i < s.discoverySteps; i++) p = must(markDiscoveryStepSeen(p, id, i, s, ORDER, ++t));
  p = must(confirmSection(p, id, 'discovery', s, ORDER, ++t));
  p = must(confirmSection(p, id, 'theory', s, ORDER, ++t));
  return p;
}

/** Làm tiếp từ phần Thực hành tới hết bài (sai vẫn tính đã làm). */
function finishFromPractice(p, id, t0) {
  const s = spec(id);
  let t = t0;
  for (const q of s.practiceIds) p = must(recordAttempt(p, id, q, att(false, ++t), s, ORDER));
  for (const q of s.applicationIds) p = must(recordAttempt(p, id, q, att(true, ++t), s, ORDER));
  return must(confirmSection(p, id, 'textbook', s, ORDER, ++t));
}

test('EX1 Bỏ qua xem lời giải: "Tiếp tục" hoàn thành phần Ví dụ và KHÔNG ghi ví dụ nào là đã xem', () => {
  let p = upToExamples(createEmptyProgress(), 'bai-1');
  assert.equal(currentSectionKey(p, 'bai-1'), 'examples');
  const t = NOW + 500;
  p = must(confirmSection(p, 'bai-1', 'examples', spec('bai-1'), ORDER, t));
  const L = p.lessons['bai-1'];
  assert.equal(L.sections.examples.doneAt, t);
  assert.deepEqual(L.examplesDone, [], 'không đánh dấu đã xem lời giải khi em bỏ qua');
  assert.equal(currentSectionKey(p, 'bai-1'), 'practice', 'phần Thực hành được mở');
  assert.equal(L.completedAt, null, 'chưa hoàn thành bài');
});

test('EX2 Xem lời giải một vài ví dụ rồi bỏ qua: chỉ ghi đúng các ví dụ đã thật sự mở hết lời giải', () => {
  let p = upToExamples(createEmptyProgress(), 'bai-5');
  const s = spec('bai-5');
  assert.equal(s.exampleCount, 5);
  p = must(markExampleDone(p, 'bai-5', 3, s, ORDER, NOW + 600));
  assert.equal(currentSectionKey(p, 'bai-5'), 'examples', 'mới xem 1/5 → phần chưa tự hoàn thành');
  p = must(confirmSection(p, 'bai-5', 'examples', s, ORDER, NOW + 601));
  assert.deepEqual(p.lessons['bai-5'].examplesDone, [3]);
  assert.equal(p.lessons['bai-5'].sections.examples.doneAt, NOW + 601);
});

test('EX3 Mở hết lời giải vẫn tự hoàn thành phần như trước; bấm "Tiếp tục" sau đó không đổi dữ liệu', () => {
  let p = upToExamples(createEmptyProgress(), 'bai-2');
  const s = spec('bai-2');
  for (let i = 0; i < s.exampleCount; i++) p = must(markExampleDone(p, 'bai-2', i, s, ORDER, NOW + 700 + i));
  const doneAt = p.lessons['bai-2'].sections.examples.doneAt;
  assert.equal(doneAt, NOW + 700 + s.exampleCount - 1, 'tự hoàn thành đúng lúc mở xong ví dụ cuối');
  const r = confirmSection(p, 'bai-2', 'examples', s, ORDER, NOW + 9999);
  assert.equal(r.ok, true);
  assert.equal(r.reason, 'already-done');
  assert.equal(r.progress, p, 'không ghi gì thêm');
});

test('EX4 Không bỏ qua được khi phần Ví dụ chưa mở (phần trước chưa xong); các phần tự động khác vẫn không xác nhận được', () => {
  const p0 = createEmptyProgress();
  assert.equal(confirmSection(p0, 'bai-1', 'examples', spec('bai-1'), ORDER, NOW).reason, 'section-locked');
  const p = upToExamples(p0, 'bai-1');
  // Thực hành / Vận dụng vẫn chỉ hoàn thành khi mọi câu đã có lượt thử – không có nút bỏ qua
  const q = must(confirmSection(p, 'bai-1', 'examples', spec('bai-1'), ORDER, NOW + 1));
  assert.equal(confirmSection(q, 'bai-1', 'practice', spec('bai-1'), ORDER, NOW + 2).reason, 'not-confirmable');
  assert.equal(confirmSection(q, 'bai-1', 'application', spec('bai-1'), ORDER, NOW + 2).reason, 'section-locked');
});

test('EX5 Học trọn bài và bỏ qua mọi lời giải → bài hoàn thành (source v2); trạng thái, "Học tiếp" và đối chiếu đúng', () => {
  let p = upToExamples(createEmptyProgress(), 'bai-3');
  p = must(confirmSection(p, 'bai-3', 'examples', spec('bai-3'), ORDER, NOW + 800));
  p = finishFromPractice(p, 'bai-3', NOW + 801);
  const L = p.lessons['bai-3'];
  assert.ok(L.completedAt, 'đủ 8 phần → tự hoàn thành bài');
  assert.equal(L.source, 'v2');
  assert.deepEqual(L.examplesDone, []);
  assert.ok(sectionStates(p, 'bai-3').every((st) => st.done));
  assert.equal(lessonStatus(p, 'bai-3'), 'done');
  assert.equal(lessonCursor(p, 'bai-3').done, true);
  assert.notEqual(resumeLessonId({ ...p, recentLessons: [{ lessonId: 'bai-3', at: NOW }] }, ORDER), 'bai-3', 'bài đã xong không còn là bài "Học tiếp"');
  const again = reconcileAll(p, SPECS, ORDER, NOW + 5000);
  assert.deepEqual(again.lessons['bai-3'], L, 'đối chiếu lại không làm đổi bài');
  assert.deepEqual(normalizeProgress(JSON.parse(JSON.stringify(p))).lessons['bai-3'], L, 'lưu rồi đọc lại (JSON) giữ nguyên');
});

test('EX6 Đã bỏ qua, sau đó mới xem lời giải: doneAt của phần không đổi, chỉ thêm ví dụ đã xem', () => {
  let p = upToExamples(createEmptyProgress(), 'bai-4');
  const s = spec('bai-4');
  p = must(confirmSection(p, 'bai-4', 'examples', s, ORDER, NOW + 900));
  for (let i = 0; i < s.exampleCount; i++) p = must(markExampleDone(p, 'bai-4', i, s, ORDER, NOW + 950 + i));
  assert.equal(p.lessons['bai-4'].sections.examples.doneAt, NOW + 900);
  assert.deepEqual(p.lessons['bai-4'].examplesDone, Array.from({ length: s.exampleCount }, (_, i) => i));
});

test('EX7 Gộp hai thiết bị (một máy bỏ qua, một máy đã xem 1 lời giải) giữ đủ cả hai thông tin', () => {
  const base = upToExamples(createEmptyProgress(), 'bai-6');
  const s = spec('bai-6');
  const skipped = must(confirmSection(base, 'bai-6', 'examples', s, ORDER, NOW + 1000));
  const viewed = must(markExampleDone(base, 'bai-6', 1, s, ORDER, NOW + 1001));
  for (const m of [mergeProgress(skipped, viewed), mergeProgress(viewed, skipped)]) {
    assert.equal(m.lessons['bai-6'].sections.examples.doneAt, NOW + 1000);
    assert.deepEqual(m.lessons['bai-6'].examplesDone, [1]);
  }
});
