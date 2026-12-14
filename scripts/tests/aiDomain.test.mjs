// Kiểm thử HÀM THUẦN của Trợ lý AI phía website (src/domain/ai/*): che thông tin cá nhân, thông báo lỗi,
// dữ liệu gửi đi (đối chiếu với bộ kiểm tra của Worker), phân tích học tập (chỉ đọc), bài tập AI + lời dẫn.
import test from 'node:test';
import assert from 'node:assert/strict';
import { redactPersonal, hasPersonalInfo, clampText, charLength, prepareQuestion, historyForRequest, MAX_QUESTION_CHARS } from '../../src/domain/ai/text.js';
import { aiErrorInfo, AI_ERROR_CODES } from '../../src/domain/ai/errors.js';
import { questionToPlain, buildExplainRequest, lessonText, buildLessonRequest, textbookInfo, buildTextbookRequest, lessonLabel } from '../../src/domain/ai/payloads.js';
import { computeInsights, insightsToFacts, answerRecords, INSIGHT_RULES } from '../../src/domain/ai/insights.js';
import { AI_TOPICS, AI_LEVELS, typesFor, generateAiExercises, verifyQuestion, validateIntro, applyIntros, introCandidates, getAiTopic } from '../../src/domain/ai/exercises.js';
import { answerText } from '../../src/services/exerciseGenerator.js';
import { explainQuestion } from '../../src/services/explanations.js';
import { getLessonContent, lessonQuestions } from '../../src/data/lessonContent.js';
import { LESSONS, TOPICS, getLesson } from '../../src/data/curriculum.js';
import { createEmptyProgress } from '../../src/domain/progressModel.js';
import { recordPracticeSession } from '../../src/domain/legacyActions.js';
import { validateRequest } from '../../worker/src/validate.js';
import { MESSAGES } from '../../worker/src/messages.js';

const DAY = 86_400_000;
const NOW = new Date(2026, 11, 13, 10, 0, 0).getTime();
const ORDER = LESSONS.map((l) => l.id);

function deepFreeze(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    Object.values(o).forEach(deepFreeze);
  }
  return o;
}

/** Một lượt luyện tập gồm `n` câu của bài `lessonId`, đúng `k` câu. */
const practice = (p, lessonId, n, k, at, id) => recordPracticeSession(p, Array.from({ length: n }, (_, i) => ({ lessonId, correct: i < k })), { id, at });

/* ------------------------------- Chữ, thông tin cá nhân ------------------------------- */

test('AD1. Che email / số điện thoại, giữ nguyên số và phép tính (1 000, 25 + 37…)', () => {
  const s = 'Em là lan.nguyen@example.com, số mẹ 0912 345 678 hoặc +84 912345678. Tính 1 000 + 250 = 1 250 và 25 + 37.';
  const r = redactPersonal(s);
  assert.ok(!r.includes('example.com') && !r.includes('0912') && !r.includes('+84'));
  assert.equal((r.match(/\[email đã ẩn\]/g) || []).length, 1);
  assert.equal((r.match(/\[số điện thoại đã ẩn\]/g) || []).length, 2);
  assert.ok(r.includes('1 000 + 250 = 1 250') && r.includes('25 + 37'));
  assert.equal(hasPersonalInfo(s), true);
  assert.equal(hasPersonalInfo('Có 100 000 đồng, 0 + 5 = 5, số 35 và 07'), false);
});

test('AD2. Chuẩn bị câu hỏi: bỏ khoảng trắng thừa, giữ xuống dòng; cắt theo kí tự Unicode', () => {
  assert.equal(prepareQuestion('  7  +   5 \r\n\r\n\r\n bằng mấy?  '), '7 + 5 \n\n bằng mấy?');
  assert.equal(charLength('🍎🍎a'), 3);
  assert.equal(clampText('abcdef', 4), 'abc…');
  assert.equal(clampText('abc', 4), 'abc');
  assert.equal([...clampText('🍎'.repeat(10), 5)].length, 5);
  assert.equal(MAX_QUESTION_CHARS, 500);
});

test('AD3. Lịch sử gửi kèm: chỉ lượt đã xong của em / trợ lý, 6 lượt cuối, mỗi lượt ≤ 600 kí tự, đã che email', () => {
  const msgs = [
    { role: 'user', text: 'câu 1', status: 'done' },
    { role: 'assistant', text: 'trả lời 1', status: 'done' },
    { role: 'user', text: 'câu lỗi', status: 'error' },
    { role: 'assistant', text: '', status: 'done' },
    { role: 'system', text: 'x', status: 'done' },
    ...Array.from({ length: 6 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', text: `lượt ${i} a@b.vn ${'x'.repeat(700)}`, status: 'done' })),
  ];
  const h = historyForRequest(msgs);
  assert.equal(h.length, 6);
  assert.ok(h.every((m) => (m.role === 'user' || m.role === 'assistant') && [...m.text].length <= 600 && !m.text.includes('a@b.vn')));
  assert.equal(h[0].text.startsWith('lượt 0'), true);
  // Gửi kèm lịch sử vẫn hợp lệ với Worker
  assert.doesNotThrow(() => validateRequest({ v: 1, mode: 'tutor', message: 'Tiếp nhé', history: h }));
});

/* ------------------------------- Thông báo lỗi ------------------------------- */

test('AD4. Thông báo lỗi: mọi mã của Worker đều có câu tiếng Việt riêng; đợi N giây; giờ có lượt mới; nút đăng nhập', () => {
  for (const code of Object.keys(MESSAGES)) assert.ok(AI_ERROR_CODES.includes(code), `thiếu mã ${code}`);
  assert.equal(aiErrorInfo('khong-co-ma-nay').code, 'server');
  assert.match(aiErrorInfo('too_fast', { retryAfter: 2.2 }).text, /Đợi 3 giây/);
  const now = new Date(2026, 11, 13, 22, 15, 0).getTime();
  const daily = aiErrorInfo('user_daily_limit', { retryAfter: 2 * 3600 - 15 * 60, now });
  assert.match(daily.text, /Lượt mới bắt đầu lúc 00:00/);
  assert.equal(daily.retry, false);
  assert.match(aiErrorInfo('ai_quota_exhausted').text, /Ngày mai/);
  assert.equal(aiErrorInfo('reauth').action, 'login');
  assert.equal(aiErrorInfo('signed_out').action, 'login');
  assert.equal(aiErrorInfo('network').retry, true);
  assert.ok(AI_ERROR_CODES.every((c) => !/token|uid|firebase/i.test(aiErrorInfo(c).text)), 'thông báo cho trẻ không nói chuyện kĩ thuật');
});

/* ------------------------------- Dữ liệu gửi đi ------------------------------- */

test('AD5. "Vì sao em sai?": đáp án đúng luôn lấy từ answerText của MathKids; gợi ý có sẵn; hợp lệ với Worker', () => {
  const q = { id: 'gen-1', type: 'mcq', prompt: '7 + 5 = ?', options: ['11', '12', '13'], answer: '12', lessonId: 'bai-7' };
  const req = buildExplainRequest({ question: q, response: '11', lessonTitle: lessonLabel('bai-7'), source: 'test' });
  assert.equal(req.mode, 'explain');
  assert.equal(req.context.correctAnswer, answerText(q));
  assert.equal(req.context.correctAnswer, '12');
  assert.equal(req.context.studentAnswer, '11');
  assert.equal(explainQuestion(q), null);
  assert.equal('hint' in req.context, false, 'không có lời giải thích sẵn → không gửi gợi ý');
  assert.match(req.context.question, /A\. 11; B\. 12; C\. 13/);
  // Câu điền số tự sinh: gợi ý lấy từ explainQuestion (cùng lời giải thích của trang Luyện tập)
  const fill = { id: 'gen-2', type: 'fill', prompt: 'Tính.', tokens: ['9', '+', '7', '=', '__BLANK__'], answer: '16' };
  const rf = buildExplainRequest({ question: fill, response: '15', source: 'practice' });
  assert.equal(rf.context.hint, explainQuestion(fill));
  assert.ok(rf.context.hint.length > 0);
  assert.match(rf.context.question, /9 \+ 7 = …/);
  assert.equal(req.context.lessonTitle, 'Bài 7. ' + getLesson('bai-7').title);
  assert.doesNotThrow(() => validateRequest({ v: 1, ...req }));

  // Câu trong bài học (có lời giải thích viết sẵn) + câu có lời văn: đáp án kèm đơn vị
  const real = lessonQuestions(getLessonContent('bai-7')).find((x) => x.explain);
  const r2 = buildExplainRequest({ question: real, response: 'không biết', source: 'lesson' });
  assert.equal(r2.context.hint, real.explain);
  assert.equal(r2.context.correctAnswer, answerText(real));
  const word = { id: 'w', type: 'word', prompt: 'Lan có 7 quả táo, mẹ cho thêm 5 quả. Hỏi Lan có bao nhiêu quả táo?', answer: '12', unit: 'quả táo' };
  const r3 = buildExplainRequest({ question: word, response: 'lan@example.com', source: 'practice' });
  assert.equal(r3.context.correctAnswer, '12 quả táo');
  assert.equal(r3.context.studentAnswer, '[email đã ẩn]');
  assert.match(questionToPlain(word), /Đơn vị của đáp số: quả táo/);
  for (const r of [r2, r3]) assert.doesNotThrow(() => validateRequest({ v: 1, ...r }));
  // Không gửi kèm id câu hỏi, lessonId, tiến độ…
  const allowed = ['question', 'studentAnswer', 'correctAnswer', 'hint', 'lessonTitle', 'source'];
  for (const r of [req, rf, r2, r3]) assert.ok(Object.keys(r.context).every((k) => allowed.includes(k)));
  assert.ok(!JSON.stringify(r2).includes(real.id));
});

test('AD6. Hỏi về bài học / SGK: cả 75 bài đều tạo được yêu cầu hợp lệ; SGK chỉ gửi tên sách, trang, mục – không gửi PDF', () => {
  assert.equal(LESSONS.length, 75);
  for (const l of LESSONS) {
    const a = buildLessonRequest(l.id, 'Em chưa hiểu phần này');
    const b = buildTextbookRequest(l.id, 'Trang nào có bài tập?');
    assert.doesNotThrow(() => validateRequest({ v: 1, ...a }), l.id);
    assert.doesNotThrow(() => validateRequest({ v: 1, ...b }), l.id);
    assert.ok([...a.context.text].length <= 4000);
    assert.ok(Object.keys(b.context).every((k) => ['title', 'topic', 'book', 'pages', 'focus', 'text'].includes(k)));
    assert.ok(!/\.pdf|sgk\/toan2/i.test(JSON.stringify(b)), 'không có đường dẫn file PDF');
  }
  assert.deepEqual(
    (({ book, pages, firstPage }) => ({ book, pages, firstPage }))(textbookInfo('bai-1')),
    { book: 'Toán 2 – Tập một', pages: 'trang 6–9', firstPage: 6 },
  );
  assert.equal(textbookInfo('bai-40').book, 'Toán 2 – Tập hai');
  assert.equal(textbookInfo('khong-co'), null);
  assert.match(lessonText('bai-1'), /^Mục tiêu: /);
});

/* ------------------------------- Phân tích học tập ------------------------------- */

test('AD7. Chưa có dữ liệu: không kết luận điểm mạnh / yếu, không xu hướng; vẫn gợi ý việc nên làm', () => {
  const p = deepFreeze(createEmptyProgress());
  const ins = computeInsights(p, { now: NOW, order: ORDER });
  assert.equal(ins.enough, false);
  assert.deepEqual([ins.strengths, ins.weaknesses], [[], []]);
  assert.equal(ins.trend.direction, null);
  assert.equal(ins.totals.answered, 0);
  assert.ok(ins.recommendations.some((r) => r.kind === 'practice' && r.to === '/bai-tap'));
  assert.ok(ins.recommendations.some((r) => r.kind === 'next-lesson' && r.to === '/kien-thuc/bai-1'));
  assert.match(insightsToFacts(ins), /Chưa đủ dữ liệu/);
});

test('AD8. Đủ dữ liệu: điểm mạnh ≥ 85 %, cần ôn < 65 % (mỗi chủ đề ≥ 8 câu); xu hướng 7 ngày; không sửa dữ liệu đầu vào', () => {
  const [t1, t2, t3] = TOPICS;
  let p = createEmptyProgress();
  // 7–14 ngày trước: chủ đề 1, 12 câu, đúng 6 (50 %)
  p = practice(p, t1.lessonIds[0], 12, 6, NOW - 10 * DAY, 'ps-old');
  // 7 ngày gần đây: chủ đề 1, 20 câu đúng cả 20; chủ đề 2: 10 câu đúng 3; chủ đề 3: 5 câu (chưa đủ để xếp loại)
  p = practice(p, t1.lessonIds[1], 20, 20, NOW - 2 * DAY, 'ps-1');
  p = practice(p, t2.lessonIds[0], 10, 3, NOW - DAY, 'ps-2');
  p = practice(p, t3.lessonIds[0], 5, 0, NOW - 3 * 3600_000, 'ps-3');
  const before = JSON.stringify(p);
  deepFreeze(p);
  const ins = computeInsights(p, { now: NOW, order: ORDER });
  assert.equal(JSON.stringify(p), before);
  assert.equal(ins.enough, true);
  assert.deepEqual(ins.totals, { answered: 47, correct: 29, accuracy: 62 });
  // Chủ đề 1: 26/32 = 81 % → không phải điểm mạnh (< 85), cũng không phải cần ôn
  assert.deepEqual(ins.strengths.map((t) => t.topicId), []);
  assert.deepEqual(ins.weaknesses.map((t) => t.topicId), [t2.id]);
  assert.ok(!ins.weaknesses.some((t) => t.topicId === t3.id), 'chủ đề 3 mới có 5 câu – chưa kết luận');
  assert.deepEqual(ins.trend.recent, { answered: 35, correct: 23, accuracy: 66 });
  assert.deepEqual(ins.trend.previous, { answered: 12, correct: 6, accuracy: 50 });
  assert.equal(ins.trend.direction, 'up');
  assert.equal(ins.activity.activeDaysLast7, 3);
  assert.equal(ins.recommendations[0].to, `/bai-tap/luyen-tap?chuDe=${t2.id}`);
  const facts = insightsToFacts(ins);
  assert.match(facts, /cần ôn thêm: .*\(30%, 10 câu\)/);
  assert.match(facts, /tiến bộ/);
  assert.doesNotThrow(() => validateRequest({ v: 1, mode: 'analysis', context: { facts } }));

  // Thêm 10 câu đúng cho chủ đề 1 → 36/42 = 86 % → điểm mạnh
  const p2 = practice(p, t1.lessonIds[2], 10, 10, NOW - DAY, 'ps-4');
  assert.deepEqual(computeInsights(p2, { now: NOW, order: ORDER }).strengths.map((t) => t.topicId), [t1.id]);
});

test('AD9. Chỉ tính LẦN THỬ ĐẦU của mỗi câu; dữ liệu v1 không có thời điểm (không vào xu hướng); câu kiểm tra có tính', () => {
  const p = createEmptyProgress();
  p.lessons['bai-7'] = {
    answers: {
      q1: { attempts: { a2: { correct: true, at: NOW - 1000 }, a1: { correct: false, at: NOW - 5000 } } },
      q2: { attempts: { v1x: { correct: true, at: NOW - 9000, source: 'v1' } } },
    },
    sections: {},
  };
  p.tests = [{ id: 'kt1', finishedAt: NOW - 2000, score: 5, details: [
    { q: { id: 'g1', lessonId: 'bai-7' }, correct: true },
    { q: { id: 'g2', lessonId: 'bai-8' }, correct: false },
    { q: { id: 'g3' }, correct: false },
  ] }];
  const recs = answerRecords(deepFreeze(p));
  const lesson = recs.filter((r) => r.source === 'lesson');
  assert.deepEqual(lesson.map((r) => [r.correct, r.at]), [[false, NOW - 5000], [true, null]]);
  assert.equal(recs.filter((r) => r.source === 'test').length, 2);
  const ins = computeInsights(p, { now: NOW, order: ORDER });
  assert.equal(ins.totals.answered, 4);
  assert.equal(ins.activity.tests, 1);
  assert.equal(ins.activity.avgTestScore, 5);
  assert.ok(ins.recommendations.some((r) => r.kind === 'review-wrong' && r.to === '/bai-tap/luyen-tap?onSai=1'));
});

test('AD10. Số liệu gửi cho AI không có biệt danh, ảnh đại diện, email hay mã tài khoản', () => {
  let p = createEmptyProgress();
  p.owner = { uid: 'uid-bi-mat-123' };
  p.profile = { ...(p.profile || {}), name: 'Bé Na', avatar: 'meo' };
  for (let i = 0; i < 3; i++) p = practice(p, 'bai-7', 8, 7, NOW - i * DAY, `ps-${i}`);
  const facts = insightsToFacts(computeInsights(p, { now: NOW, order: ORDER }));
  for (const secret of ['uid-bi-mat-123', 'Bé Na', 'meo', '@']) assert.ok(!facts.includes(secret), secret);
  assert.ok(INSIGHT_RULES.minTotal >= 15);
});

/* ------------------------------- Bài tập AI ------------------------------- */

test('AD11. Tạo bài tập: mọi chủ đề × mức độ đều tạo được; mỗi câu qua kiểm tra của code; cùng seed → cùng đề', () => {
  for (const t of AI_TOPICS) {
    for (const lv of AI_LEVELS) {
      assert.ok(typesFor(t.id, lv.id).length > 0, `${t.id}/${lv.id}`);
      const qs = generateAiExercises({ topicId: t.id, level: lv.id, count: 5, seed: 7 });
      assert.equal(qs.length, 5, `${t.id}/${lv.id}`);
      assert.ok(qs.every((q) => verifyQuestion(q) && q.isAiExercise && q.aiTopic === t.id && q.level === lv.id));
      assert.deepEqual(qs.map((q) => q.id), ['ai-1', 'ai-2', 'ai-3', 'ai-4', 'ai-5']);
      assert.deepEqual(generateAiExercises({ topicId: t.id, level: lv.id, count: 5, seed: 7 }), qs);
    }
  }
  const onlyWord = generateAiExercises({ topicId: 'cong', level: 'co-ban', types: ['word'], count: 3, seed: 1 });
  assert.ok(onlyWord.length === 3 && onlyWord.every((q) => q.type === 'word'));
  assert.deepEqual(generateAiExercises({ topicId: 'khong-co', level: 'co-ban' }), []);
  assert.deepEqual(generateAiExercises({ topicId: 'cong', level: 'co-ban', types: ['match'] }), []);
  assert.equal(getAiTopic('tien').label, 'Tiền Việt Nam');
});

test('AD12. verifyQuestion bắt được đề sai (đáp án không có trong phương án, phép tính sai, đáp số không phải số)', () => {
  assert.equal(verifyQuestion({ type: 'mcq', prompt: '2 + 2 = ?', options: ['3', '5'], answer: '4' }), false);
  assert.equal(verifyQuestion({ type: 'mcq', prompt: '2 + 2 = ?', options: ['4', '4', '5'], answer: '4' }), false);
  assert.equal(verifyQuestion({ type: 'fill', prompt: 'Tính.', tokens: ['9', '+', '7', '=', '__BLANK__'], answer: '15' }), false);
  assert.equal(verifyQuestion({ type: 'fill', prompt: 'Tính.', tokens: ['9', '+', '7', '=', '__BLANK__'], answer: '16' }), true);
  assert.equal(verifyQuestion({ type: 'fill', prompt: 'Số?', tokens: ['1 000', '−', '__BLANK__', '=', '400'], answer: '600' }), true);
  assert.equal(verifyQuestion({ type: 'word', prompt: 'Hỏi?', answer: 'mười' }), false);
  assert.equal(verifyQuestion({ type: 'match', prompt: 'Nối', items: [] }), false);
  assert.equal(verifyQuestion(null), false);
});

const WORD = { id: 'ai-1', type: 'word', prompt: 'Mai có 55 viên bi, Hoa có 47 viên bi. Hỏi Mai có nhiều hơn Hoa bao nhiêu viên bi?', answer: '8', unit: 'viên bi' };

test('AD13. Lời dẫn AI hợp lệ: 1–2 câu, không số, dùng đúng nhân vật trong đề; tự thêm dấu chấm', () => {
  assert.deepEqual(validateIntro(WORD, 'Giờ ra chơi, Mai và Hoa rủ nhau chơi bắn bi ở sân trường'), { ok: true, text: 'Giờ ra chơi, Mai và Hoa rủ nhau chơi bắn bi ở sân trường.' });
  assert.equal(validateIntro(WORD, 'Một buổi sáng đẹp trời. Mai mang túi bi ra sân!').ok, true);
  const chim = { id: 'x', type: 'word', prompt: 'Trên cành có 8 con chim, có thêm 7 con chim bay đến. Hỏi trên cành có tất cả bao nhiêu con chim?', answer: '15', unit: 'con chim' };
  assert.equal(validateIntro(chim, 'Sáng sớm, khu vườn nhỏ rộn ràng tiếng chim hót.').ok, true);
});

test('AD14. Lời dẫn AI bị loại khi: có số / từ chỉ số lượng / từ gợi phép tính, có câu hỏi, link, nhân vật mới, quá dài', () => {
  const reject = (intro, reason) => assert.equal(validateIntro(WORD, intro).reason, reason, intro);
  reject('Mai có 3 túi bi rất đẹp.', 'chars');
  reject('Hai bạn Mai và Hoa ra sân chơi.', 'math-words');
  reject('Mai và Hoa có mười túi bi.', 'math-words');
  reject('Mẹ cho Mai thêm bi mới.', 'math-words');
  reject('Mai có nhiều bi hơn Hoa.', 'math-words');
  reject('Các bạn ơi, ai có nhiều bi?', 'chars');
  reject('Xem thêm tại https://vi.wikipedia.org nhé.', 'chars');
  reject('Mai và Hoa <b>chơi bi</b>.', 'chars');
  reject('Giờ ra chơi, Mai rủ bạn Lan cùng chơi bi.', 'new-name');
  reject('Mai đi học. Hoa đi học. Cả lớp vui chơi.', 'sentences');
  reject('Ngắn quá.', 'length');
  reject(`Mai ${'rất '.repeat(50)}vui.`, 'length');
  reject('Mai chơi bi (Lan(Hoa cổ vũ.', 'new-name'); // tên lạ có kí tự đặc biệt – không làm lỗi biểu thức chính quy
  assert.equal(validateIntro({ ...WORD, type: 'mcq' }, 'Giờ ra chơi, Mai và Hoa chơi bi.').reason, 'not-word');
  assert.equal(validateIntro(WORD, null).reason, 'length');
});

test('AD15. Gắn lời dẫn: chỉ câu có id khớp + qua kiểm tra; lời đề / đáp án / đơn vị KHÔNG đổi; chỉ gửi lời đề cho AI', () => {
  const w2 = { ...WORD, id: 'ai-2' };
  const qs = deepFreeze([
    { id: 'ai-1', type: 'mcq', prompt: '7 + 5 = ?', options: ['11', '12'], answer: '12' },
    w2,
    { ...WORD, id: 'ai-3' },
  ]);
  const cands = introCandidates(qs);
  assert.deepEqual(cands, [{ id: 'ai-2', text: WORD.prompt }, { id: 'ai-3', text: WORD.prompt }]);
  assert.ok(cands.every((c) => !('answer' in c) && !('unit' in c)));
  const payload = { v: 1, mode: 'exercise', context: { topic: getAiTopic('loi-van').label, level: 'trung-binh', items: cands } };
  assert.doesNotThrow(() => validateRequest(payload));

  const intro = 'Giờ ra chơi, Mai và Hoa chơi bi.';
  const { questions, applied, rejected } = applyIntros(qs, [
    { id: 'ai-1', intro }, // trắc nghiệm → không dùng
    { id: 'ai-3', intro: 'Mai có 8 viên bi.' }, // có số → loại
    { id: 'ai-3', intro }, // trùng id → bỏ (chỉ xét bản đầu)
    { id: 'khong-co', intro },
  ]);
  assert.equal(applied, 0);
  assert.equal(rejected, 2);
  assert.deepEqual(questions, qs);

  const ok = applyIntros(qs, [{ id: 'ai-2', intro }]);
  assert.equal(ok.applied, 1);
  assert.equal(ok.questions[1].aiIntro, intro);
  const { aiIntro, ...rest } = ok.questions[1];
  assert.deepEqual(rest, w2);
  assert.equal(ok.questions[1].prompt, WORD.prompt);
  assert.equal(applyIntros(qs, null).applied, 0);
});

/* ------------------------------- Hiển thị câu trả lời ------------------------------- */

test('AD16. Định dạng câu trả lời: đoạn / danh sách / chữ đậm / phép tính – không có HTML; đổi * x - thành × −', async () => {
  const { formatReply, normalizeMath, inlineSegments } = await import('../../src/domain/ai/format.js');
  assert.equal(normalizeMath('7 * 5 = 35, 7 x 5, 9 - 4 = 5, ngày 13/12'), '7 × 5 = 35, 7 × 5, 9 − 4 = 5, ngày 13/12');
  const blocks = formatReply('Em làm thế này nhé:\n\n- Bước 1: tính **9 + 1 = 10**\n- Bước 2: 10 + 5 = 15\n\n1. Đếm\n2) Viết\nVậy 9 + 6 = ? Em thử nhé. <script>alert(1)</script>');
  assert.deepEqual(blocks.map((b) => b.type), ['p', 'ul', 'ol', 'p']);
  assert.deepEqual(blocks[1].items[0], [{ kind: 'text', text: 'Bước 1: tính ' }, { kind: 'strong', text: '9 + 1 = 10' }]);
  assert.deepEqual(blocks[1].items[1], [{ kind: 'text', text: 'Bước 2: ' }, { kind: 'math', text: '10 + 5 = 15' }]);
  assert.deepEqual(blocks[3].lines[0].filter((s) => s.kind === 'math').map((s) => s.text), ['9 + 6 = ?']);
  assert.ok(blocks[3].lines[0].some((s) => s.kind === 'text' && s.text.includes('<script>')), 'thẻ HTML chỉ là chữ thường');
  assert.deepEqual(inlineSegments('1 000 + 250 = 1 250 và 8 : 2 = 4'), [
    { kind: 'math', text: '1 000 + 250 = 1 250' }, { kind: 'text', text: ' và ' }, { kind: 'math', text: '8 : 2 = 4' },
  ]);
  assert.deepEqual(inlineSegments('Bước 1: cộng'), [{ kind: 'text', text: 'Bước 1: cộng' }], 'dấu ":" sau số thứ tự không phải phép chia');
  assert.deepEqual(formatReply(''), []);
});

test('AD17. Phép tính dài: chỉ xuống dòng ngay trước dấu phép tính; số hàng nghìn và "dấu + số" luôn đi liền; chữ số không đổi', async () => {
  const { mathDisplay, inlineSegments, MATH_WRAP_AFTER } = await import('../../src/domain/ai/format.js');
  const NB = '\u00A0';
  assert.equal(MATH_WRAP_AFTER, 16);
  assert.deepEqual(mathDisplay('9 + 6 = 15'), { text: '9 + 6 = 15', long: false }, 'phép tính ngắn giữ nguyên, nằm trọn một dòng');
  assert.deepEqual(mathDisplay('100 + 200 = 300'), { text: '100 + 200 = 300', long: false });
  const r = mathDisplay('1 000 + 200 + 30 + 4 = 1 234');
  assert.equal(r.long, true);
  assert.equal(r.text, `1${NB}000 +${NB}200 +${NB}30 +${NB}4 =${NB}1${NB}234`);
  const breaksBefore = [...r.text].flatMap((c, i) => (c === ' ' ? [r.text[i + 1]] : []));
  assert.deepEqual(breaksBefore, ['+', '+', '+', '='], 'chỗ được xuống dòng: chỉ ngay trước dấu phép tính');
  const d = mathDisplay('125 + 37 + 48 + 99 + 100 = 409');
  assert.equal(d.text.replaceAll(NB, ' '), '125 + 37 + 48 + 99 + 100 = 409', 'chỉ đổi loại dấu cách');
  assert.equal(mathDisplay('120 : 4 + 15 − 8 × 2 = 34').text, `120 :${NB}4 +${NB}15 −${NB}8 ×${NB}2 =${NB}34`);
  assert.deepEqual(mathDisplay(''), { text: '', long: false });
  // số có dấu cách không ngắt (U+00A0) cũng được nhận là MỘT số khi tách phép tính
  assert.deepEqual(inlineSegments(`Ta có 1${NB}000 + 250 = 1${NB}250.`).filter((s) => s.kind === 'math').map((s) => s.text), [`1${NB}000 + 250 = 1${NB}250`]);
});
