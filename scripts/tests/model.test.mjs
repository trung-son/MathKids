// Kiểm thử mô hình v2 và đối chiếu với nội dung bài học thật (GĐ 1). Chạy: node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSON_CONTENT, LESSON_SECTIONS, lessonQuestions } from '../../src/data/lessonContent.js';
import { SECTION_KEYS, normalizeProgress, normalizeLesson, createEmptyProgress, summarizeAnswer } from '../../src/domain/progressModel.js';
import { ORDER, SPECS, ADDED, NOW } from './fixtures.mjs';

test('Mô hình: 8 khoá phần trùng khớp LESSON_SECTIONS (cùng thứ tự)', () => {
  assert.deepEqual(SECTION_KEYS, LESSON_SECTIONS.map((s) => s.key));
});

test('Mô hình: thông số 75 bài khớp nội dung đã xác minh (5 khám phá, 11 câu; ví dụ: 74 bài 4, bài 5 có 5)', () => {
  assert.equal(ORDER.length, 75);
  for (const id of ORDER) {
    const s = SPECS.get(id);
    assert.deepEqual(s.questionIds, lessonQuestions(LESSON_CONTENT[id]).map((q) => q.id), id);
    assert.equal(s.questionIds.length, 11, id);
    assert.equal(s.discoverySteps, 5, id);
    assert.equal(s.exampleCount, id === 'bai-5' ? 5 : 4, id);
    assert.equal(s.warmUpIds.length, 1, id);
  }
  assert.equal([...SPECS.values()].reduce((n, s) => n + s.questionIds.length, 0), 825);
  // mọi câu bổ sung đều thuộc một bài; tổng 17
  assert.equal(ADDED.size, 17);
  const all = new Set([...SPECS.values()].flatMap((s) => s.questionIds));
  for (const q of ADDED) assert.ok(all.has(q), q);
});

test('Mô hình: dữ liệu hỏng không làm lỗi (normalize)', () => {
  for (const bad of [null, undefined, 5, 'x', [], { lessons: 'x' }, { lessons: { 'bai-1': 5 } }, { profile: 9, settings: [], recentLessons: {}, tests: [null, 3], practiceSessions: 'x' }]) {
    const p = normalizeProgress(bad);
    assert.equal(p.schemaVersion, 2);
  }
  const L = normalizeLesson({ seen: { objectives: 'x', theory: NOW }, sections: { practice: { doneAt: -1 }, theory: { doneAt: NOW } }, discoverySeen: [3, 1, 1, -2, 'a'], answers: { q: { attempts: { a: { correct: 'yes', at: NOW }, b: { correct: true, at: NOW } } } }, completedAt: 'hôm qua', access: 'admin' });
  assert.deepEqual(L.seen, { theory: NOW });
  assert.deepEqual(L.sections, { theory: { doneAt: NOW } });
  assert.deepEqual(L.discoverySeen, [1, 3]);
  assert.deepEqual(Object.keys(L.answers.q.attempts), ['b']);
  assert.equal(L.completedAt, null);
  assert.equal(L.access, null);
  assert.deepEqual(normalizeProgress(createEmptyProgress()), createEmptyProgress());
});

test('Mô hình: tóm tắt câu trả lời theo thứ tự thời gian, trùng thời điểm thì theo ID (không phụ thuộc thứ tự lưu)', () => {
  const e1 = { attempts: { b: { correct: true, at: NOW }, a: { correct: false, at: NOW } } };
  const e2 = { attempts: { a: { correct: false, at: NOW }, b: { correct: true, at: NOW } } };
  assert.deepEqual(summarizeAnswer(e1), summarizeAnswer(e2));
  assert.equal(summarizeAnswer(e1).lastCorrect, true);
  assert.deepEqual(summarizeAnswer(undefined), { attempted: false, count: 0, bestCorrect: false, lastCorrect: null, lastAt: null });
});
