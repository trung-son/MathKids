/**
 * Dữ liệu mẫu cho kiểm thử GĐ 1.
 * – Thông số bài học lấy từ nội dung THẬT (75 bài, ID câu hỏi thật, questionUpdates.js thật).
 * – Dữ liệu v1 là dữ liệu TỰ TẠO đúng cấu trúc state v1 (services/storage.js), không lấy dữ liệu học sinh.
 *   Tên hồ sơ dùng tên giả "HS mẫu".
 */
import { LESSON_CONTENT } from '../../src/data/lessonContent.js';
import { LESSONS } from '../../src/data/curriculum.js';
import { ADDED_QUESTION_IDS } from '../../src/data/questionUpdates.js';
import { lessonSpecFromContent } from '../../src/domain/sequence.js';
import { SECTION_KEYS } from '../../src/domain/progressModel.js';

export const ORDER = LESSONS.map((l) => l.id);
export const SPECS = new Map(ORDER.map((id) => [id, lessonSpecFromContent(LESSON_CONTENT[id])]));
export const ADDED = ADDED_QUESTION_IDS;
export const NOW = 1_800_000_000_000; // thời điểm cố định cho kiểm thử
export const SOURCE = 'thiet-bi-mau';
export const OPTS = { specs: SPECS, order: ORDER, addedIds: ADDED, now: NOW, sourceId: SOURCE };

export const ALL_SEEN = Object.fromEntries(SECTION_KEYS.map((k) => [k, true]));
export const oldQuestions = (id) => SPECS.get(id).questionIds.filter((q) => !ADDED.has(q));
export const addedQuestions = (id) => SPECS.get(id).questionIds.filter((q) => ADDED.has(q));
/** answers v1: mỗi câu một giá trị đúng/sai (mặc định xen kẽ đúng/sai để kiểm tra "sai vẫn là đã thử"). */
export const answersFor = (ids, correct = (i) => i % 3 !== 0) => Object.fromEntries(ids.map((q, i) => [q, correct(i)]));

/** State v1 rỗng – đúng DEFAULT_STATE của services/storage.js. */
export function emptyV1() {
  return {
    version: 1,
    profile: { name: '' },
    settings: { largeText: false, reduceMotion: false },
    completedLessons: {},
    recentLessons: [],
    practice: { sessions: 0, answered: 0, correct: 0, byLesson: {} },
    tests: [],
    lessonActivity: {},
  };
}

const testRecord = (n, finishedAt) => ({
  id: `kt-mau${n}`,
  kindId: 'giua-hk1',
  title: 'Kiểm tra giữa học kì 1',
  scopeTitle: 'Chủ đề 1–4',
  query: 'loai=giua-hk1',
  total: 2,
  correct: 1,
  score: 5,
  durationSec: 300 + n,
  timeLimitSec: 1200,
  finishedAt,
  details: [
    { q: { id: `gen-${n}-1`, type: 'mcq', prompt: '7 + 5 = ?', options: ['11', '12', '13'], answer: '12', lessonId: 'bai-7' }, response: '12', correct: true },
    { q: { id: `gen-${n}-2`, type: 'fill', prompt: 'Số?', tokens: ['9', '+', '__BLANK__', '=', '15'], answer: '6', lessonId: 'bai-7' }, response: '5', correct: false },
  ],
  isSample: true,
});

/**
 * Bản v1 mẫu "học sinh đã dùng một thời gian", có đủ các loại bài:
 *  bai-1  A  (đã đánh dấu, đủ hoạt động)
 *  bai-2  A  (đã đánh dấu nhưng hoạt động chưa đủ – vẫn là A vì đó là trạng thái chính thức v1)
 *  bai-3  B  (đủ 8 seen, đủ câu cũ, câu bổ sung b3-p8 CHƯA làm)
 *  bai-9  B  (đủ 8 seen, đủ câu cũ và cả 2 câu bổ sung, các câu đều SAI → sai vẫn là đã thử)
 *  bai-4  C  (đủ 8 seen, thiếu 1 câu cũ)
 *  bai-12 C  (đủ câu, thiếu seen.textbook)
 *  bai-6  C  (chỉ mở trang: seen.objectives)
 *  bai-40 A  (đánh dấu không theo thứ tự)
 *  bai-99 orphan (bài không tồn tại); 1 câu lạ trong bai-1; 1 khoá seen lạ trong bai-12
 */
export function sampleV1() {
  const v = emptyV1();
  v.profile.name = 'HS mẫu';
  v.settings = { largeText: true, reduceMotion: false };
  v.completedLessons = { 'bai-1': 1_700_000_100_000, 'bai-2': 1_700_000_200_000, 'bai-40': 1_700_000_900_000 };
  v.recentLessons = [
    { lessonId: 'bai-12', at: 1_700_001_000_000 },
    { lessonId: 'bai-4', at: 1_700_000_800_000 },
    { lessonId: 'bai-3', at: 1_700_000_700_000 },
  ];
  v.practice = { sessions: 4, answered: 40, correct: 31, byLesson: { 'bai-1': { answered: 20, correct: 17 }, 'bai-7': { answered: 20, correct: 14 } } };
  v.tests = [testRecord(2, 1_700_000_600_000), testRecord(1, 1_700_000_500_000)];
  v.lessonActivity = {
    'bai-1': { seen: { ...ALL_SEEN }, answers: { ...answersFor(oldQuestions('bai-1')), 'cau-khong-ton-tai': true } },
    'bai-2': { seen: { objectives: true, warmUp: true }, answers: answersFor(oldQuestions('bai-2').slice(0, 2)) },
    'bai-3': { seen: { ...ALL_SEEN }, answers: answersFor(oldQuestions('bai-3')) },
    'bai-9': { seen: { ...ALL_SEEN }, answers: answersFor([...oldQuestions('bai-9'), ...addedQuestions('bai-9')], () => false) },
    'bai-4': { seen: { ...ALL_SEEN }, answers: answersFor(oldQuestions('bai-4').slice(1)) },
    'bai-12': { seen: { ...ALL_SEEN, textbook: undefined, abc: true }, answers: answersFor(oldQuestions('bai-12')) },
    'bai-6': { seen: { objectives: true }, answers: {} },
    'bai-99': { seen: { objectives: true }, answers: { 'x-1': true } },
  };
  delete v.lessonActivity['bai-12'].seen.textbook;
  return v;
}
