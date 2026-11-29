/**
 * NỘI DUNG BÀI GIẢNG – CỔNG TRUY CẬP CHUNG
 * -------------------------------------------------------------
 * Nội dung từng chủ đề nằm trong src/data/lessons/chu-de-XX.js.
 * Chỉ bài có `verified: true` mới được hiển thị trên giao diện.
 *
 * Cấu trúc một bài (8 phần bắt buộc):
 *
 * 'bai-N': {
 *   verified: true | false,
 *   verifiedNote: 'Đã đối chiếu SGK trang …',   // hoặc ghi rõ phần còn thiếu nếu false
 *   objectives:  ['…'],                                     // 1. Mục tiêu
 *   warmUp:      { text, figure?, question? },              // 2. Khởi động
 *   discovery:   [{ title, text: ['…'], figure?, sgkPage }],// 3. Khám phá
 *   theory:      ['…' | { title: 'Nhận xét …', text }],    // 4. Kiến thức trọng tâm
 *                // Dùng dạng { title, text } cho nhận xét rút ra từ hoạt động/ví dụ (không phải quy tắc SGK).
 *   assumed: true  – đặt trên một mục khám phá, ví dụ hoặc câu hỏi có số liệu giả định
 *                    (vd. cân nặng đồ vật) để hiện nhãn "Tình huống giả định".
 *   examples:    [{ title, problem, figure?, steps: ['…'], answer }], // 5. Ví dụ giải từng bước
 *   practice:    [Question],                                // 6. Thực hành (tương tác)
 *   application: [Question],                                // 7. Vận dụng (tương tác)
 *   textbook:    { pages: [..], focus: [{ page, label }] }, // 8. Liên kết SGK (trang in)
 * }
 *
 * Question: cùng định dạng với khu Bài tập (mcq, fill, operator, match, order, column, word)
 *           + tuỳ chọn `id` (bắt buộc), `hint`, `explain`, `figure` (hình minh hoạ).
 * figure:   xem src/components/lesson/LessonFigure.jsx (tens, numberLine, parts, column,
 *           compare, math, split, groups, cards, bars, table, solution, emoji, … chain – sơ đồ mũi tên, equalGroups – nhóm bằng nhau,
 *           solids – hình khối, canStack – tháp hộp, blocks – mô hình trăm, chục, đơn vị,
 *           money – tờ tiền Việt Nam (hình vẽ đơn giản); numberLine có thể ghi đơn vị: unit 'dm' | 'm' | 'km'),
 *           pictograph – biểu đồ tranh, dice – xúc xắc, ballBox – hộp bóng (Chủ đề 13).
 */
import { TOPIC_01_LESSONS } from './lessons/chu-de-01.js';
import { TOPIC_02_LESSONS } from './lessons/chu-de-02.js';
import { TOPIC_03_LESSONS } from './lessons/chu-de-03.js';
import { TOPIC_04_LESSONS } from './lessons/chu-de-04.js';
import { TOPIC_05_LESSONS } from './lessons/chu-de-05.js';
import { TOPIC_06_LESSONS } from './lessons/chu-de-06.js';
import { TOPIC_07_LESSONS } from './lessons/chu-de-07.js';
import { TOPIC_08_LESSONS } from './lessons/chu-de-08.js';
import { TOPIC_09_LESSONS } from './lessons/chu-de-09.js';
import { TOPIC_10_LESSONS } from './lessons/chu-de-10.js';
import { TOPIC_11_LESSONS } from './lessons/chu-de-11.js';
import { TOPIC_12_LESSONS } from './lessons/chu-de-12.js';
import { TOPIC_13_LESSONS } from './lessons/chu-de-13.js';
import { TOPIC_14_LESSONS } from './lessons/chu-de-14.js';

export const LESSON_CONTENT = {
  ...TOPIC_01_LESSONS,
  ...TOPIC_02_LESSONS,
  ...TOPIC_03_LESSONS,
  ...TOPIC_04_LESSONS,
  ...TOPIC_05_LESSONS,
  ...TOPIC_06_LESSONS,
  ...TOPIC_07_LESSONS,
  ...TOPIC_08_LESSONS,
  ...TOPIC_09_LESSONS,
  ...TOPIC_10_LESSONS,
  ...TOPIC_11_LESSONS,
  ...TOPIC_12_LESSONS,
  ...TOPIC_13_LESSONS,
  ...TOPIC_14_LESSONS,
};

/** Trả về nội dung đã xác minh, hoặc null. */
export function getLessonContent(lessonId) {
  const c = LESSON_CONTENT[lessonId];
  return c && c.verified === true ? c : null;
}

/** 'verified' | 'draft' | 'none' */
export function getLessonContentStatus(lessonId) {
  const c = LESSON_CONTENT[lessonId];
  if (!c) return 'none';
  return c.verified === true ? 'verified' : 'draft';
}

export const countVerifiedLessons = () =>
  Object.values(LESSON_CONTENT).filter((c) => c.verified === true).length;

/** 8 phần của một bài giảng – thứ tự cố định. */
export const LESSON_SECTIONS = [
  { key: 'objectives', title: 'Mục tiêu bài học', icon: '🎯' },
  { key: 'warmUp', title: 'Khởi động', icon: '🚀' },
  { key: 'discovery', title: 'Khám phá', icon: '🔍' },
  { key: 'theory', title: 'Ghi nhớ', icon: '⭐' },
  { key: 'examples', title: 'Ví dụ minh hoạ', icon: '💡' },
  { key: 'practice', title: 'Thực hành', icon: '✏️' },
  { key: 'application', title: 'Vận dụng', icon: '🌱' },
  { key: 'textbook', title: 'Sách giáo khoa', icon: '📖' },
];

/** Tất cả câu hỏi tương tác trong một bài (để tính tiến độ). */
export function lessonQuestions(content) {
  if (!content) return [];
  return [content.warmUp?.question, ...(content.practice || []), ...(content.application || [])].filter(Boolean);
}
