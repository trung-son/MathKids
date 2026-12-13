/**
 * DANH MỤC 8 TRÒ CHƠI (GĐ 3 – đã phát triển, chơi được). Mỗi trò có cơ chế chơi riêng; câu hỏi tự sinh theo phạm vi
 * kiến thức Toán 2 (không phải câu hỏi trong SGK). Thành phần giao diện của từng trò được tải khi mở trò đó (lazy).
 */
import { lazy } from 'react';
import {
  RACE_LEVELS, KINGDOM_LEVELS, MARKET_LEVELS, CLOCK_LEVELS, SHAPE_LEVELS, DETECTIVE_LEVELS, BUBBLE_LEVELS, OBSTACLE_LEVELS,
} from './logic/games.js';

export const GAMES = [
  {
    id: 'duong-dua', title: 'Đường đua tính nhẩm', icon: '🏎️', color: 'orange', featured: true,
    desc: 'Tính nhẩm thật nhanh để xe của em vượt qua bạn Rùa và về đích!',
    skills: ['Cộng, trừ nhẩm', 'Bảng nhân, chia 2 và 5'], relatedTopics: [2, 4, 8],
    howTo: ['Phép tính hiện trên bảng ở giữa đường đua.', 'Bấm vào đáp án đúng: xe của em tiến lên một chặng.', 'Về đích trước bạn Rùa là em thắng!'],
    rules: ['Đường đua có 10 chặng. Bạn Rùa đi đều đặn, không vội.', 'Trả lời sai: xe dừng lại 1 giây rồi em thử câu khác.', 'Thắng và đúng từ 9/10 câu: 3 sao · thắng: 2 sao · đi được 7 chặng: 1 sao.'],
    levels: RACE_LEVELS, Component: lazy(() => import('./race/RaceGame.jsx')),
  },
  {
    id: 'vuong-quoc-so', title: 'Giải cứu vương quốc số', icon: '👑', color: 'purple', featured: true,
    desc: 'Vượt qua 5 vùng đất, giải các câu đố về số để giải cứu vương quốc!',
    skills: ['Cấu tạo số', 'Thứ tự số', 'Tia số', 'Cân bằng phép tính'], relatedTopics: [1, 10],
    howTo: ['Chọn một vùng đất trên bản đồ.', 'Mỗi vùng có 5 câu đố với cách chơi riêng: xếp thẻ số, bắc cầu, nhảy trên tia số, cân thăng bằng.', 'Giải xong một vùng (ít nhất 1 sao) thì vùng tiếp theo được mở khoá.'],
    rules: ['Sai thì làm lại câu đó – không bị mất lượt.', 'Sai 0–1 lần: 3 sao · 2–3 lần: 2 sao · nhiều hơn: 1 sao.'],
    levels: KINGDOM_LEVELS, Component: lazy(() => import('./kingdom/KingdomGame.jsx')),
  },
  {
    id: 'sieu-thi', title: 'Siêu thị Toán học', icon: '🛒', color: 'green', featured: true,
    desc: 'Đi siêu thị, chọn tờ tiền để trả đúng giá và tính tiền thừa.',
    skills: ['Tiền Việt Nam', 'Cộng, trừ số tròn trăm'], relatedTopics: [11, 12],
    howTo: ['Xem món hàng và giá tiền.', 'Bấm vào các tờ tiền (100, 200, 500, 1 000 đồng) để đặt vào khay.', 'Đủ đúng số tiền thì bấm "Trả tiền".'],
    rules: ['Bấm vào tờ tiền trong khay để lấy lại.', 'Màn 2: tính tổng tiền hai món trước khi trả.', 'Màn 3: đưa tờ 1 000 đồng rồi nhận đúng tiền thừa.'],
    levels: MARKET_LEVELS, Component: lazy(() => import('./market/MarketGame.jsx')),
  },
  {
    id: 'dong-ho', title: 'Đồng hồ kỳ diệu', icon: '⏰', color: 'teal', featured: true,
    desc: 'Đọc giờ trên đồng hồ kim, tự quay kim cho đúng giờ.',
    skills: ['Xem đồng hồ', 'Giờ – phút', 'Buổi trong ngày'], relatedTopics: [6],
    howTo: ['Nhìn kim ngắn (chỉ giờ) và kim dài (chỉ phút).', 'Chọn cách đọc đúng, hoặc kéo kim cho đồng hồ chỉ đúng giờ.', 'Có thể dùng nút +/− để chỉnh kim.'],
    rules: ['Mỗi màn 6 câu. Kim dài chỉ số 3 là 15 phút, chỉ số 6 là 30 phút.', 'Đúng từ 90%: 3 sao · 70%: 2 sao · 50%: 1 sao.'],
    levels: CLOCK_LEVELS, Component: lazy(() => import('./clock/ClockGame.jsx')),
  },
  {
    id: 'ghep-hinh', title: 'Ghép hình thông minh', icon: '🧩', color: 'blue',
    desc: 'Phân loại hình, nhận ra khối trụ – khối cầu và xếp mảnh ghép vừa khít.',
    skills: ['Hình tam giác, tứ giác', 'Khối trụ, khối cầu', 'Ghép hình'], relatedTopics: [5, 9],
    howTo: ['Màn 1: đưa hình vào đúng giỏ.', 'Màn 2: chọn đồ vật có dạng khối trụ hay khối cầu.', 'Màn 3: chọn mảnh ghép, xoay nếu cần, rồi bấm vào ô để đặt mảnh.'],
    rules: ['Màn 3: mảnh được đặt sao cho ô đầu tiên của mảnh nằm ở ô em bấm.', 'Bấm vào mảnh đã đặt để nhấc ra.'],
    levels: SHAPE_LEVELS, Component: lazy(() => import('./shapes/ShapesGame.jsx')),
  },
  {
    id: 'tham-tu', title: 'Thám tử tìm số', icon: '🔍', color: 'pink',
    desc: 'Dùng kính lúp tìm quy luật của dãy số và lần theo manh mối tìm số bí ẩn.',
    skills: ['Quy luật dãy số', 'Cấu tạo số', 'Suy luận'], relatedTopics: [1, 10],
    howTo: ['Tìm quy luật rồi điền số còn thiếu.', 'Màn "Số bí ẩn": đọc manh mối; cần thêm thì bấm kính lúp mở manh mối mới.', 'Dùng bàn phím số để trả lời.'],
    rules: ['Đoán đúng khi dùng ít manh mối: được nhiều điểm hơn.', 'Gợi ý (💡) giúp em nhìn ra quy luật.'],
    levels: DETECTIVE_LEVELS, Component: lazy(() => import('./detective/DetectiveGame.jsx')),
  },
  {
    id: 'ban-bong', title: 'Bắn bóng phép tính', icon: '🎈', color: 'pink', featured: true,
    desc: 'Bắn trúng quả bóng mang kết quả đúng của phép tính.',
    skills: ['Cộng, trừ nhẩm', 'Bảng nhân, chia 2 và 5'], relatedTopics: [2, 4, 8],
    howTo: ['Đọc phép tính ở khẩu pháo.', 'Bấm vào quả bóng có kết quả đúng để bắn.', 'Bóng bay chậm – em cứ bình tĩnh.'],
    rules: ['10 lượt bắn. Bắn trúng ngay lần đầu được nhiều điểm hơn.', 'Bắn nhầm không bị trừ điểm, chỉ là chưa được điểm lượt đó.'],
    levels: BUBBLE_LEVELS, Component: lazy(() => import('./bubbles/BubblesGame.jsx')),
  },
  {
    id: 'vuot-chuong-ngai', title: 'Vượt chướng ngại vật', icon: '🏃', color: 'yellow',
    desc: 'Chạy qua 8 chướng ngại vật trên hành trình, có cờ lưu giữa đường.',
    skills: ['Ôn tập tổng hợp', 'So sánh số', 'Đơn vị đo'], relatedTopics: [1, 6, 10, 11],
    howTo: ['Bạn nhỏ chạy tới chướng ngại vật thì dừng lại.', 'Trả lời đúng để nhảy qua.', 'Qua cờ 🚩 là đã lưu – lỡ hết tim thì chơi tiếp từ cờ gần nhất.'],
    rules: ['Có 3 trái tim. Sai mất 1 tim.', 'Sai ít: nhiều sao.'],
    levels: OBSTACLE_LEVELS, Component: lazy(() => import('./obstacle/ObstacleGame.jsx')),
  },
];

/** ID cũ (thẻ "sắp ra mắt" của GĐ 1) → trò mới tương ứng, để liên kết cũ vẫn mở được. */
export const LEGACY_GAME_IDS = {
  'dua-xe-phep-cong': 'duong-dua', 'hai-tao-phep-tru': 'ban-bong', 'bang-nhan-vui': 'ban-bong', 'xep-hinh': 'ghep-hinh',
  'dong-ho-thong-minh': 'dong-ho', 'cua-hang-ti-hon': 'sieu-thi', 'thap-so': 'vuong-quoc-so', 'can-thang-bang': 'vuong-quoc-so',
};

export const getGame = (id) => GAMES.find((g) => g.id === id) || null;
