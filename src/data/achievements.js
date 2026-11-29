/** Huy hiệu thành tích – tính từ tiến độ đã lưu (không phải dữ liệu SGK). */
export const ACHIEVEMENTS = [
  { id: 'first-lesson', icon: '🌟', title: 'Khởi đầu tốt', desc: 'Hoàn thành bài học đầu tiên', test: (s) => Object.keys(s.completedLessons).length >= 1 },
  { id: 'ten-lessons', icon: '📚', title: 'Chăm học', desc: 'Hoàn thành 10 bài học', test: (s) => Object.keys(s.completedLessons).length >= 10 },
  { id: 'first-practice', icon: '✏️', title: 'Bắt tay luyện tập', desc: 'Hoàn thành 1 lượt luyện tập', test: (s) => s.practice.sessions >= 1 },
  { id: 'fifty-correct', icon: '🎯', title: 'Thiện xạ', desc: 'Trả lời đúng 50 câu', test: (s) => s.practice.correct >= 50 },
  { id: 'first-test', icon: '📝', title: 'Dũng cảm', desc: 'Làm bài kiểm tra đầu tiên', test: (s) => s.tests.length >= 1 },
  { id: 'perfect-test', icon: '🏆', title: 'Điểm 10', desc: 'Đạt điểm 10 một bài kiểm tra', test: (s) => s.tests.some((t) => t.score === 10) },
];

export const computeAchievements = (state) => ACHIEVEMENTS.map((a) => ({ ...a, unlocked: a.test(state) }));
