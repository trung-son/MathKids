/**
 * Ảnh đại diện MINH HOẠ (biểu tượng con vật, đồ vật) – không dùng ảnh thật của trẻ (bảo vệ quyền riêng tư).
 * `id` được lưu trong hồ sơ (profile.avatar) và đồng bộ theo tài khoản.
 */
export const AVATARS = [
  { id: 'meo', icon: '🐱', label: 'Mèo con', color: 'orange' },
  { id: 'cun', icon: '🐶', label: 'Cún con', color: 'yellow' },
  { id: 'gau-truc', icon: '🐼', label: 'Gấu trúc', color: 'green' },
  { id: 'cao', icon: '🦊', label: 'Cáo nhỏ', color: 'orange' },
  { id: 'tho', icon: '🐰', label: 'Thỏ trắng', color: 'pink' },
  { id: 'ho', icon: '🐯', label: 'Hổ con', color: 'yellow' },
  { id: 'ech', icon: '🐸', label: 'Ếch xanh', color: 'green' },
  { id: 'ky-lan', icon: '🦄', label: 'Kỳ lân', color: 'purple' },
  { id: 'chim-canh-cut', icon: '🐧', label: 'Chim cánh cụt', color: 'blue' },
  { id: 'su-tu', icon: '🦁', label: 'Sư tử', color: 'yellow' },
  { id: 'gau-tui', icon: '🐨', label: 'Gấu túi', color: 'teal' },
  { id: 'bach-tuoc', icon: '🐙', label: 'Bạch tuộc', color: 'pink' },
  { id: 'ten-lua', icon: '🚀', label: 'Tên lửa', color: 'blue' },
  { id: 'ngoi-sao', icon: '⭐', label: 'Ngôi sao', color: 'yellow' },
  { id: 'cau-vong', icon: '🌈', label: 'Cầu vồng', color: 'purple' },
  { id: 'ro-bot', icon: '🤖', label: 'Rô-bốt', color: 'teal' },
];

export const getAvatar = (id) => AVATARS.find((a) => a.id === id) || null;
