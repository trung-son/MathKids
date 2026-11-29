/** Các dạng bài tập được hỗ trợ trong khu Bài tập / Kiểm tra. */
export const EXERCISE_TYPES = [
  { id: 'mcq', label: 'Trắc nghiệm', icon: '🔘', desc: 'Chọn một đáp án đúng.' },
  { id: 'fill', label: 'Điền số', icon: '🔢', desc: 'Điền số thích hợp vào ô trống.' },
  { id: 'operator', label: 'Điền phép tính', icon: '➗', desc: 'Chọn dấu phép tính hoặc dấu so sánh.' },
  { id: 'match', label: 'Nối đáp án', icon: '🔗', desc: 'Nối mỗi phép tính với kết quả đúng.' },
  { id: 'order', label: 'Sắp xếp số', icon: '📶', desc: 'Sắp xếp các số theo thứ tự.' },
  { id: 'column', label: 'Đặt tính và tính', icon: '🧾', desc: 'Tính theo cột dọc.' },
  { id: 'word', label: 'Toán có lời văn', icon: '📖', desc: 'Đọc đề và giải bài toán.' },
];

export const EXERCISE_TYPE_MAP = Object.fromEntries(EXERCISE_TYPES.map((t) => [t.id, t]));

/** Ô trống trong biểu thức. */
export const BLANK = '__BLANK__';
