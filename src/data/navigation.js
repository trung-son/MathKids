export const MAIN_NAV = [
  { to: '/', label: 'Trang chủ', short: 'Trang chủ', icon: '🏠', color: 'blue', end: true },
  { to: '/kien-thuc', label: 'Kiến thức', short: 'Kiến thức', icon: '📚', color: 'green' },
  { to: '/bai-tap', label: 'Bài tập', short: 'Bài tập', icon: '✏️', color: 'orange' },
  { to: '/kiem-tra', label: 'Kiểm tra', short: 'Kiểm tra', icon: '📝', color: 'purple' },
  { to: '/tro-choi', label: 'Trò chơi', short: 'Trò chơi', icon: '🎮', color: 'pink' },
  { to: '/sgk', label: 'Sách giáo khoa', short: 'SGK', icon: '📖', color: 'teal' },
];

/**
 * Trợ lý AI: chỉ có ở thanh bên (màn rộng hơn 760 px) khi AI đã được bật. KHÔNG thêm vào thanh điều hướng dưới của
 * điện thoại (giữ 6 cột). Trên điện thoại: nút 🤖 ở thanh trên CHỈ khi vừa chỗ (420–760 px; chữ lớn 440–760 px – xem
 * styles/ai.css); màn hẹp hơn vào bằng thẻ ở Trang chủ, nút "Hỏi AI về bài này" trong bài học, nút "Hỏi AI vì sao sai".
 */
export const AI_NAV = { to: '/tro-ly-ai', label: 'Trợ lý AI', short: 'Trợ lý AI', icon: '🤖', color: 'purple' };

export const ACCOUNT_NAV = [
  { to: '/thanh-tich', label: 'Thành tích', icon: '🏆', color: 'yellow' },
  { to: '/tai-khoan', label: 'Tài khoản', icon: '🔐', color: 'purple' },
  { to: '/ho-so', label: 'Hồ sơ học tập', icon: '🧒', color: 'yellow' },
  { to: '/cai-dat', label: 'Cài đặt', icon: '⚙️', color: 'blue' },
];
