// Kiểm thử GIẢI THÍCH ĐÁP ÁN cho câu hỏi tự sinh và chế độ ÔN CÂU SAI.
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateQuestions, answerText } from '../../src/services/exerciseGenerator.js';
import { explainQuestion, explainFact } from '../../src/services/explanations.js';
import { wrongTestQuestions } from '../../src/services/review.js';
import { LESSONS } from '../../src/data/curriculum.js';

test('EX1. Cách tính theo chương trình lớp 2: tách làm tròn 10, có nhớ theo cột, nhân là cộng lặp, chia là ngược của nhân', () => {
  assert.equal(explainFact(8, '+', 5), 'Tách 5 = 2 + 3: 8 + 2 = 10, rồi 10 + 3 = 13.');
  assert.equal(explainFact(13, '−', 5), 'Tách 5 = 3 + 2: 13 − 3 = 10, rồi 10 − 2 = 8.');
  assert.match(explainFact(38, '+', 25), /8 \+ 5 = 13, viết 3 nhớ 1; 3 \+ 2 thêm 1 bằng 6.*= 63/);
  assert.match(explainFact(62, '−', 37), /2 không trừ được 7, lấy 12 − 7 = 5.*= 25/);
  assert.equal(explainFact(2, '×', 3), '2 × 3 = 2 + 2 + 2 = 6.');
  assert.equal(explainFact(15, ':', 5), '15 : 5 = 3 vì 5 × 3 = 15.');
});

test('EX2. Mọi câu tự sinh (75 bài × nhiều lượt): có giải thích thì giải thích chứa đúng đáp án, không lỗi', () => {
  let explained = 0, total = 0;
  for (const l of LESSONS) {
    for (let seed = 1; seed <= 6; seed++) {
      for (const q of generateQuestions({ lessonIds: [l.id], count: 8, seed: seed * 1000 + l.number })) {
        total += 1;
        const e = explainQuestion(q);
        if (!e) continue;
        explained += 1;
        assert.equal(typeof e, 'string');
        const ans = q.type === 'match' ? q.items[0].right : q.type === 'order' ? q.answer[0] : String(q.answer).replace(/\s/g, '');
        // đáp án (bỏ khoảng trắng phân cách nghìn) phải xuất hiện trong lời giải
        assert.ok(e.replace(/\s/g, '').includes(String(ans).replace(/\s/g, '')) || q.type === 'operator', `${q.type}: ${q.prompt} ${JSON.stringify(q.tokens || '')} → "${e}" (đáp án ${answerText(q)})`);
      }
    }
  }
  assert.ok(explained / total > 0.5, `có giải thích cho ${explained}/${total} câu`);
});

test('EX3. Ôn câu sai: lấy câu sai từ bài kiểm tra, bỏ trùng, giữ giới hạn', () => {
  const q = (n) => ({ id: `q${n}`, type: 'fill', prompt: 'Điền số', tokens: [String(n), '+', '1', '=', '__BLANK__'], answer: String(n + 1), lessonId: 'bai-1' });
  const tests = [
    { id: 'kt-2', details: [{ q: q(1), correct: false }, { q: q(2), correct: true }, { q: q(3), correct: false }] },
    { id: 'kt-1', details: [{ q: { ...q(1), id: 'q9' }, correct: false }, { q: q(4), correct: false }] },
  ];
  const list = wrongTestQuestions(tests, 10);
  assert.deepEqual(list.map((x) => x.tokens[0]), ['1', '3', '4'], 'bỏ câu đúng và câu trùng (khác id)');
  assert.ok(list.every((x) => x.isSample && x.id.startsWith('w')));
  assert.equal(wrongTestQuestions(tests, 2).length, 2);
  assert.deepEqual(wrongTestQuestions([], 5), []);
});
