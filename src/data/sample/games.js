/**
 * DANH SÁCH TRÒ CHƠI – GIAI ĐOẠN 1 (chỉ giao diện & điều hướng)
 * Các trò chơi chưa được phát triển; `status: 'planned'`.
 * `relatedTopics` dùng số thứ tự chủ đề trong SGK để gợi ý luyện tập liên quan.
 */
export const GAMES = [
  { id: 'dua-xe-phep-cong', title: 'Đua xe phép cộng', icon: '🏎️', color: 'blue', desc: 'Trả lời nhanh phép cộng để xe về đích trước.', relatedTopics: [2, 4], skills: ['Cộng nhẩm', 'Phản xạ'], status: 'planned', featured: true },
  { id: 'hai-tao-phep-tru', title: 'Hái táo phép trừ', icon: '🍎', color: 'green', desc: 'Hái những quả táo có kết quả phép trừ đúng.', relatedTopics: [2, 4], skills: ['Trừ nhẩm'], status: 'planned', featured: true },
  { id: 'bang-nhan-vui', title: 'Bảng nhân vui nhộn', icon: '🎈', color: 'orange', desc: 'Bắn bóng bay mang kết quả bảng nhân 2, bảng nhân 5.', relatedTopics: [8], skills: ['Bảng nhân'], status: 'planned', featured: true },
  { id: 'xep-hinh', title: 'Thợ xếp hình', icon: '🧩', color: 'purple', desc: 'Ghép các mảnh để tạo thành hình tứ giác, đường gấp khúc.', relatedTopics: [5], skills: ['Hình phẳng'], status: 'planned' },
  { id: 'dong-ho-thong-minh', title: 'Đồng hồ thông minh', icon: '⏰', color: 'teal', desc: 'Quay kim đồng hồ đúng giờ được yêu cầu.', relatedTopics: [6], skills: ['Xem đồng hồ'], status: 'planned' },
  { id: 'cua-hang-ti-hon', title: 'Cửa hàng tí hon', icon: '🛒', color: 'pink', desc: 'Dùng tiền Việt Nam để mua đồ cho đúng.', relatedTopics: [11], skills: ['Tiền Việt Nam'], status: 'planned' },
  { id: 'thap-so', title: 'Tháp số 1 000', icon: '🏰', color: 'yellow', desc: 'Xếp các số có ba chữ số theo thứ tự để xây tháp.', relatedTopics: [10], skills: ['So sánh số'], status: 'planned' },
  { id: 'can-thang-bang', title: 'Cân thăng bằng', icon: '⚖️', color: 'orange', desc: 'Đặt quả cân ki-lô-gam sao cho cân thăng bằng.', relatedTopics: [3], skills: ['Ki-lô-gam'], status: 'planned' },
];

export const getGame = (id) => GAMES.find((g) => g.id === id) || null;
