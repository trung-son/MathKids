// Kiểm thử bộ sinh câu hỏi MẪU của khu Luyện tập / Kiểm tra (src/services/exerciseGenerator.js + src/data/sample/skills.js).
// Chống tái diễn lỗi "Luyện 10 câu" chỉ ra 4–7 câu ở Bài 25, 27, 29, 46, 47, 66. Chạy: node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateQuestions, checkAnswer } from '../../src/services/exerciseGenerator.js';
import { SKILLS, LESSON_SKILLS } from '../../src/data/sample/skills.js';
import { TEST_KINDS, lessonsForKind } from '../../src/data/sample/tests.js';
import { LESSONS, TOPICS } from '../../src/data/curriculum.js';
import { LESSON_CONTENT, lessonQuestions } from '../../src/data/lessonContent.js';
import { BLANK } from '../../src/data/sample/exerciseTypes.js';
import { createRng } from '../../src/utils/random.js';

/** Chữ ký giống hệt cách bộ sinh loại câu trùng (exerciseGenerator.js). */
const signature = (q) => JSON.stringify([q.type, q.prompt, q.tokens, q.a, q.b, q.items, q.numbers, q.visual]);
const SHORT_BEFORE = ['bai-25', 'bai-27', 'bai-29', 'bai-46', 'bai-47', 'bai-66'];
const CHANGED_SKILLS = ['hinh-phang', 'gio-phut', 'hinh-khoi', 'chac-chan-co-the'];

/** Câu trả lời đúng theo dạng câu (để chấm thử). */
const correctResponse = (q) => {
  if (q.type === 'match') return Object.fromEntries(q.items.map((it, i) => [i, it.right]));
  return q.answer;
};
/** Ô nhập số của giao diện chỉ nhận chữ số và khoảng trắng, tối đa 7 ký tự (QuestionView.jsx). */
const typeable = (ans) => /^\d{1,7}$/.test(String(ans).replace(/\s+/g, '').replace(/\./g, ''));

/** Các vấn đề cấu trúc của một câu (rỗng = hợp lệ). */
function problems(q, type) {
  const p = [];
  if (q.type !== type) p.push(`dạng ${q.type} ≠ ${type}`);
  if (!q.prompt || typeof q.prompt !== 'string') p.push('thiếu đề');
  if (q.type === 'mcq' || q.type === 'operator') {
    if (new Set(q.options).size !== q.options.length) p.push(`lựa chọn trùng: ${q.options}`);
    if (!q.options.includes(q.answer)) p.push(`đáp án "${q.answer}" không có trong lựa chọn`);
    if (q.options.length < 2) p.push('ít hơn 2 lựa chọn');
  }
  if (q.type === 'fill' || q.type === 'operator') {
    const blanks = (q.tokens || []).filter((t) => t === BLANK).length;
    if (blanks !== 1) p.push(`${blanks} ô trống`);
  }
  if (['fill', 'word', 'column'].includes(q.type) && !typeable(q.answer)) p.push(`đáp án "${q.answer}" không nhập được`);
  if (q.type === 'order') {
    if (new Set(q.numbers).size !== q.numbers.length) p.push('số trùng');
    if ([...q.answer].sort().join() !== [...q.numbers].sort().join()) p.push('đáp án không phải hoán vị');
  }
  if (q.type === 'match') {
    const rights = q.items.map((i) => i.right);
    if (new Set(rights).size !== rights.length) p.push('vế phải trùng');
    if ([...rights].sort().join() !== [...q.rightOptions].sort().join()) p.push('rightOptions sai');
  }
  if (!checkAnswer(q, correctResponse(q))) p.push('đáp án đúng bị chấm sai');
  if (q.type === 'mcq') {
    const wrong = q.options.find((o) => o !== q.answer);
    if (checkAnswer(q, wrong)) p.push(`lựa chọn sai "${wrong}" bị chấm đúng`);
  }
  return p;
}

test('G1 Mọi bài (75 bài) đều sinh đủ 10 câu KHÁC NHAU cho "Luyện 10 câu"', () => {
  const short = [];
  for (const l of LESSONS) {
    assert.ok((LESSON_SKILLS[l.id] || []).length > 0, `${l.id} không có kĩ năng luyện tập`);
    for (let s = 0; s < 30; s++) {
      const qs = generateQuestions({ lessonIds: [l.id], count: 10, seed: `${l.id}#${s}` });
      const distinct = new Set(qs.map(signature)).size;
      if (qs.length !== 10 || distinct !== 10) { short.push(`${l.id} seed ${s}: ${qs.length} câu, ${distinct} khác nhau`); break; }
    }
  }
  assert.deepEqual(short, []);
});

test('G2 Sáu bài từng thiếu câu (25, 27, 29, 46, 47, 66): đủ 10 câu luyện tập và 8 câu "Kiểm tra theo bài"', () => {
  for (const id of SHORT_BEFORE) {
    for (let s = 0; s < 300; s++) {
      assert.equal(generateQuestions({ lessonIds: [id], count: 10, seed: s }).length, 10, `${id} seed ${s} (10 câu)`);
      assert.equal(generateQuestions({ lessonIds: [id], count: 8, seed: `t${s}` }).length, 8, `${id} seed ${s} (8 câu)`);
    }
  }
});

test('G3 Đề theo chủ đề (12 câu) và các đề định kì (15/20 câu) sinh đủ số câu', () => {
  for (const t of TOPICS) {
    for (let s = 0; s < 40; s++) assert.equal(generateQuestions({ lessonIds: t.lessonIds, count: 12, seed: `${t.id}~${s}` }).length, 12, `${t.id} seed ${s}`);
  }
  for (const kind of TEST_KINDS.filter((k) => k.topics)) {
    for (let s = 0; s < 20; s++) assert.equal(generateQuestions({ lessonIds: lessonsForKind(kind), count: kind.count, seed: `${kind.id}~${s}` }).length, kind.count, `${kind.id} seed ${s}`);
  }
});

test('G4 Mọi câu do mọi kĩ năng sinh ra đều hợp lệ và được chấm đúng', () => {
  const bad = new Map();
  for (const [id, skill] of Object.entries(SKILLS)) {
    for (const type of skill.types) {
      for (let s = 0; s < 150; s++) {
        const q = skill.make(createRng(`${id}|${type}|${s}`), type);
        if (!q) continue;
        const p = problems(q, type);
        if (p.length) bad.set(`${id}/${type}: ${p.join('; ')}`, q.prompt);
      }
    }
  }
  assert.deepEqual([...bad.entries()], []);
});

/* ---------- G5: đáp án của các mẫu câu mới phải đúng kiến thức (tính lại độc lập, không dùng code của skills.js) ---------- */

// Bài 29 – các buổi: sáng 1–10 giờ, trưa 11–12 giờ, chiều 13–18 giờ, tối 19–21 giờ, đêm 22–24 giờ.
const PART_OF_DAY = (h) => (h >= 13 && h <= 18 ? 'chiều' : h >= 19 && h <= 21 ? 'tối' : h >= 22 && h <= 24 ? 'đêm' : null);
// Bài 46, 47 – dạng khối của đồ vật quen thuộc (đáp án tham chiếu).
const SHAPE_OF = {
  'quả bóng': 'khối cầu', 'quả cam': 'khối cầu', 'quả địa cầu': 'khối cầu', 'quả bóng chày': 'khối cầu', 'quả bóng chuyền': 'khối cầu',
  'viên bi': 'khối cầu', 'quả bóng bàn': 'khối cầu',
  'hộp sữa hình lon': 'khối trụ', 'cái trống': 'khối trụ', 'cây nến': 'khối trụ', 'khúc gỗ': 'khối trụ', 'ống tre': 'khối trụ',
  'ống đựng bút': 'khối trụ', 'ống nhựa': 'khối trụ', 'lon nước ngọt': 'khối trụ',
};

function expectedAnswer(skillId, q) {
  const text = q.prompt;
  const tok = (q.tokens || []).join(' ');
  let m;
  switch (skillId) {
    case 'gio-phut':
      if ((m = /^(\d+) giờ còn gọi là:$/.exec(text))) { const h = +m[1]; return `${h - 12} giờ ${PART_OF_DAY(h)}`; }
      if ((m = /^(\d+) giờ (chiều|tối|đêm) còn gọi là __BLANK__ giờ$/.exec(tok))) {
        const h = +m[1] + 12;
        assert.equal(PART_OF_DAY(h), m[2], `"${tok}": ${h} giờ không thuộc buổi ${m[2]}`);
        return String(h);
      }
      if ((m = /^Kim ngắn chỉ số (\d+), kim dài chỉ số 12\./.exec(text))) return m[1];
      if (tok === '1 ngày = __BLANK__ giờ') return '24';
      if (tok === '1 giờ = __BLANK__ phút') return '60';
      return undefined;
    case 'hinh-phang':
      if ((m = /điểm (\w)\. Điểm (\w) ở đúng vạch (\d+) của thước/.exec(text))) { assert.equal(q.tokens[0], m[1] + m[2]); return m[3]; }
      if ((m = /: (\w\w) dài (\d+) cm, (\w\w) dài (\d+) cm\./.exec(text))) {
        const a = +m[2], b = +m[4];
        assert.deepEqual([q.tokens[0], q.tokens[2]], [`${a} cm`, `${b} cm`]);
        return a > b ? '>' : a < b ? '<' : '=';
      }
      if ((m = /dài (\d+) cm\. Đoạn thẳng \w\w (dài hơn|ngắn hơn) đoạn thẳng \w\w (\d+) cm/.exec(text))) return String(m[2] === 'dài hơn' ? +m[1] + +m[3] : +m[1] - +m[3]);
      if ((m = /vẽ đoạn thẳng \w\w dài (\d+) cm: .* ở vạch nào/.exec(text))) return `Vạch ${m[1]}`;
      return undefined;
    case 'hinh-khoi': {
      if ((m = /^(.+) có dạng khối gì\?$/.exec(text))) {
        const shape = SHAPE_OF[m[1].toLowerCase()];
        assert.ok(shape, `chưa có đáp án tham chiếu cho "${m[1]}"`);
        return shape === 'khối cầu' ? 'Khối cầu' : 'Khối trụ';
      }
      if ((m = /^Có các đồ vật: (.+)\. Có bao nhiêu đồ vật có dạng (khối cầu|khối trụ)\?$/.exec(text))) {
        const names = m[1].split(', ');
        names.forEach((n) => assert.ok(SHAPE_OF[n], `chưa có đáp án tham chiếu cho "${n}"`));
        assert.equal(new Set(names).size, names.length, 'đồ vật bị lặp');
        return String(names.filter((n) => SHAPE_OF[n] === m[2]).length);
      }
      return undefined;
    }
    case 'chac-chan-co-the': {
      const asked = /là (?:bi|bóng|kẹo) (\S+)\.$/.exec(text)?.[1];
      if ((m = /(?:Hộp|Túi) chỉ có (?:bi|bóng|kẹo) (\S+)\./.exec(text))) return asked === m[1] ? 'chắc chắn' : 'không thể';
      if ((m = /(?:Hộp|Túi) có (?:bi|bóng|kẹo) (\S+) và (?:bi|bóng|kẹo) (\S+)\./.exec(text))) return asked === m[1] || asked === m[2] ? 'có thể' : 'không thể';
      if ((m = /Mặt trên ___ có (\d+) chấm\./.exec(text))) return +m[1] >= 1 && +m[1] <= 6 ? 'có thể' : 'không thể';
      if ((m = /Mặt trên ___ có ít hơn (\d+) chấm\./.exec(text))) { assert.ok(+m[1] >= 7); return 'chắc chắn'; }
      return undefined;
    }
    default:
      return undefined;
  }
}

test('G5 Đáp án các mẫu câu của 4 kĩ năng đã bổ sung đúng kiến thức (tính lại độc lập)', () => {
  const unchecked = new Set();
  for (const id of CHANGED_SKILLS) {
    for (const type of SKILLS[id].types) {
      for (let s = 0; s < 1500; s++) {
        const q = SKILLS[id].make(createRng(`${id}/${type}/${s}`), type);
        if (!q) continue;
        const exp = expectedAnswer(id, q);
        if (exp === undefined) { unchecked.add(`${id}: ${q.prompt}`); continue; }
        assert.equal(q.answer, exp, `${id}: "${q.prompt}" ${q.tokens ? q.tokens.join(' ') : ''}`);
        if (q.unit) assert.equal(q.unit, 'cm');
      }
    }
  }
  // Những câu không tính lại được bằng biểu thức chỉ được phép là các câu trắc nghiệm cố định (đã soát tay), đã có đáp án trong lựa chọn (G4).
  for (const u of unchecked) assert.match(u, /^(hinh-phang|chac-chan-co-the): /, `câu chưa được kiểm: ${u}`);
});

test('G6 Các kĩ năng đã bổ sung không chép nguyên văn câu hỏi trong 75 bài học', () => {
  const norm = (s) => String(s ?? '').replace(/^Chọn từ thích hợp: /, '').replace(/\s+/g, ' ').trim().toLowerCase();
  const key = (q) => JSON.stringify([norm(q.prompt), (q.tokens || []).map(norm), norm(q.answer)]);
  const lessonKeys = new Map();
  for (const l of LESSONS) for (const q of lessonQuestions(LESSON_CONTENT[l.id])) lessonKeys.set(key(q), `${l.id}/${q.id}`);
  // Câu có sẵn từ trước trong bộ sinh (không phải câu mới bổ sung), tình cờ trùng câu khởi động Bài 28.
  const PRE_EXISTING = new Set(['ba điểm cùng nằm trên một đường thẳng được gọi là:']);
  const copies = new Set();
  for (const id of CHANGED_SKILLS) {
    for (const type of SKILLS[id].types) {
      for (let s = 0; s < 3000; s++) {
        const q = SKILLS[id].make(createRng(`copy|${id}|${type}|${s}`), type);
        if (q && lessonKeys.has(key(q)) && !PRE_EXISTING.has(norm(q.prompt))) copies.add(`${id}: "${q.prompt}" = ${lessonKeys.get(key(q))}`);
      }
    }
  }
  assert.deepEqual([...copies], []);
});
