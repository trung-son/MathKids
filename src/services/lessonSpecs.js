/**
 * Thông số 75 bài (dùng cho chuyển đổi dữ liệu và luật học) lấy từ nội dung đã xác minh.
 * Không chứa nội dung mới – chỉ đọc lessonContent, curriculum, questionUpdates.
 */
import { LESSON_CONTENT } from '../data/lessonContent.js';
import { LESSONS } from '../data/curriculum.js';
import { ADDED_QUESTION_IDS } from '../data/questionUpdates.js';
import { lessonSpecFromContent } from '../domain/sequence.js';

export const LESSON_ORDER = LESSONS.map((l) => l.id);
export const LESSON_SPECS = new Map(LESSON_ORDER.filter((id) => LESSON_CONTENT[id]).map((id) => [id, lessonSpecFromContent(LESSON_CONTENT[id])]));
export { ADDED_QUESTION_IDS };
