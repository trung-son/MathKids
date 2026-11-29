/**
 * Danh sách các câu hỏi được BỔ SUNG vào bài học sau khi bài đã nghiệm thu (các đợt chuẩn hóa).
 *
 * Dùng để giữ tương thích với tiến độ học tập cũ (LessonPage – phương án A):
 *  – học sinh đã làm hết các câu có từ trước và xem đủ các phần vẫn được coi là "đã học xong phần cũ";
 *  – trang bài nhắc "Có N câu hỏi mới chưa làm" thay vì làm mất thẻ hoàn thành.
 * Không thay đổi dữ liệu bài học, ID câu hỏi hay cấu trúc LocalStorage.
 * Mỗi đợt bổ sung câu hỏi sau này chỉ cần thêm một mục vào QUESTION_UPDATES.
 */
export const QUESTION_UPDATES = [
  {
    addedAt: '2026-11-29',
    note: 'Đợt 3 chuẩn hóa: câu hỏi thứ 11 cho bài 1, 8, 15, 16, 17',
    ids: ['b1-p8', 'b8-p8', 'b15-p8', 'b16-p8', 'b17-p8'],
  },
  {
    addedAt: '2026-11-29',
    note: 'Đợt 4 chuẩn hóa: câu hỏi thứ 11 cho bài 2, 7, 10, 11, 18',
    ids: ['b2-p8', 'b7-p8', 'b10-p8', 'b11-p8', 'b18-p8'],
  },
  {
    addedAt: '2026-11-29',
    note: 'Đợt 5 chuẩn hóa: bài 3 (thêm 1 câu), bài 4, 13, 9 (thêm 2 câu)',
    ids: ['b3-p8', 'b4-p7', 'b4-p8', 'b13-p7', 'b13-p8', 'b9-p7', 'b9-p8'],
  },
];

/** ID của mọi câu hỏi được bổ sung sau nghiệm thu. */
export const ADDED_QUESTION_IDS = new Set(QUESTION_UPDATES.flatMap((u) => u.ids));
