/**
 * ⚠️ DỮ LIỆU MẪU – CẤU HÌNH BÀI KIỂM TRA
 * -------------------------------------------------------------
 * Phạm vi các bài kiểm tra định kì dưới đây được ƯỚC LƯỢNG theo thứ tự chủ đề
 * trong SGK, chưa theo kế hoạch dạy học của nhà trường. Câu hỏi được sinh
 * tự động từ bộ kĩ năng mẫu (xem skills.js).
 */
import { TOPICS } from '../curriculum.js';

const lessonsOfTopics = (numbers) =>
  TOPICS.filter((t) => numbers.includes(t.number)).flatMap((t) => t.lessonIds);

export const TEST_KINDS = [
  { id: 'theo-bai', label: 'Kiểm tra theo bài', icon: '📘', desc: 'Chọn một bài học và làm bài kiểm tra ngắn.', count: 8, minutes: 10, needs: 'lesson', color: 'blue' },
  { id: 'theo-chu-de', label: 'Kiểm tra theo chủ đề', icon: '🗂️', desc: 'Ôn lại toàn bộ một chủ đề.', count: 12, minutes: 15, needs: 'topic', color: 'green' },
  { id: 'giua-hk1', label: 'Kiểm tra giữa học kì 1', icon: '🍂', desc: 'Phạm vi mẫu: chủ đề 1 – 3.', count: 15, minutes: 25, topics: [1, 2, 3], color: 'orange' },
  { id: 'cuoi-hk1', label: 'Kiểm tra cuối học kì 1', icon: '❄️', desc: 'Phạm vi mẫu: chủ đề 1 – 7.', count: 20, minutes: 35, topics: [1, 2, 3, 4, 5, 6, 7], color: 'purple' },
  { id: 'giua-hk2', label: 'Kiểm tra giữa học kì 2', icon: '🌸', desc: 'Phạm vi mẫu: chủ đề 8 – 11.', count: 15, minutes: 25, topics: [8, 9, 10, 11], color: 'pink' },
  { id: 'cuoi-hk2', label: 'Kiểm tra cuối học kì 2', icon: '☀️', desc: 'Phạm vi mẫu: chủ đề 8 – 14.', count: 20, minutes: 35, topics: [8, 9, 10, 11, 12, 13, 14], color: 'teal' },
  { id: 'tong-hop', label: 'Kiểm tra tổng hợp', icon: '🏆', desc: 'Toàn bộ chương trình Toán 2.', count: 20, minutes: 35, topics: TOPICS.map((t) => t.number), color: 'yellow' },
];

export const getTestKind = (id) => TEST_KINDS.find((k) => k.id === id) || null;

/** Danh sách bài học thuộc phạm vi của một bài kiểm tra định kì. */
export const lessonsForKind = (kind) => (kind?.topics ? lessonsOfTopics(kind.topics) : []);
