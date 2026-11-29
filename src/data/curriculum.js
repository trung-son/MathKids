/**
 * CHƯƠNG TRÌNH TOÁN LỚP 2 – DỮ LIỆU CHÍNH THỨC
 * -------------------------------------------------------------
 * Nguồn: Mục lục SGK Toán 2 – bộ "Kết nối tri thức với cuộc sống"
 * (NXB Giáo dục Việt Nam), Tập một (trang 4–5) và Tập hai (trang 2–3).
 * Đã đối chiếu trực tiếp với file PDF trong thư mục /References.
 *
 * - `page`    : số trang IN trên sách (trang bắt đầu của bài).
 * - `endPage` : trang in cuối cùng của bài (= trang bắt đầu bài kế tiếp − 1,
 *               riêng bài cuối mỗi tập lấy theo trang trước "Một số thuật ngữ").
 * - `book`    : 1 = Tập một, 2 = Tập hai (chỉ dùng nội bộ để mở đúng file PDF,
 *               giao diện KHÔNG chia theo tập).
 *
 * KHÔNG thêm nội dung kiến thức vào file này. Nội dung bài học (khi đã xác minh)
 * đặt trong `lessonContent.js`.
 */

export const CURRICULUM_SOURCE = {
  series: 'Kết nối tri thức với cuộc sống',
  publisher: 'NXB Giáo dục Việt Nam',
  subject: 'Toán 2',
  program: 'Chương trình GDPT 2018',
  verified: true,
};

const RAW_TOPICS = [
  {
    number: 1, book: 1, title: 'Ôn tập và bổ sung', icon: '🔢',
    lessons: [
      [1, 'Ôn tập các số đến 100', 6],
      [2, 'Tia số. Số liền trước, số liền sau', 10],
      [3, 'Các thành phần của phép cộng, phép trừ', 13],
      [4, 'Hơn, kém nhau bao nhiêu', 16],
      [5, 'Ôn tập phép cộng, phép trừ (không nhớ) trong phạm vi 100', 19],
      [6, 'Luyện tập chung', 23],
    ],
  },
  {
    number: 2, book: 1, title: 'Phép cộng, phép trừ trong phạm vi 20', icon: '➕',
    lessons: [
      [7, 'Phép cộng (qua 10) trong phạm vi 20', 26],
      [8, 'Bảng cộng (qua 10)', 33],
      [9, 'Bài toán về thêm, bớt một số đơn vị', 36],
      [10, 'Luyện tập chung', 38],
      [11, 'Phép trừ (qua 10) trong phạm vi 20', 41],
      [12, 'Bảng trừ (qua 10)', 47],
      [13, 'Bài toán về nhiều hơn, ít hơn một số đơn vị', 50],
      [14, 'Luyện tập chung', 53],
    ],
  },
  {
    number: 3, book: 1, title: 'Làm quen với khối lượng, dung tích', icon: '⚖️',
    lessons: [
      [15, 'Ki-lô-gam', 57],
      [16, 'Lít', 62],
      [17, 'Thực hành và trải nghiệm với các đơn vị ki-lô-gam, lít', 66],
      [18, 'Luyện tập chung', 70],
    ],
  },
  {
    number: 4, book: 1, title: 'Phép cộng, phép trừ (có nhớ) trong phạm vi 100', icon: '🧮',
    lessons: [
      [19, 'Phép cộng (có nhớ) số có hai chữ số với số có một chữ số', 72],
      [20, 'Phép cộng (có nhớ) số có hai chữ số với số có hai chữ số', 76],
      [21, 'Luyện tập chung', 80],
      [22, 'Phép trừ (có nhớ) số có hai chữ số cho số có một chữ số', 83],
      [23, 'Phép trừ (có nhớ) số có hai chữ số cho số có hai chữ số', 89],
      [24, 'Luyện tập chung', 95],
    ],
  },
  {
    number: 5, book: 1, title: 'Làm quen với hình phẳng', icon: '📐',
    lessons: [
      [25, 'Điểm, đoạn thẳng, đường thẳng, đường cong, ba điểm thẳng hàng', 98],
      [26, 'Đường gấp khúc. Hình tứ giác', 102],
      [27, 'Thực hành gấp, cắt, ghép, xếp hình. Vẽ đoạn thẳng', 106],
      [28, 'Luyện tập chung', 110],
    ],
  },
  {
    number: 6, book: 1, title: 'Ngày – giờ, giờ – phút, ngày – tháng', icon: '🕒',
    lessons: [
      [29, 'Ngày – giờ, giờ – phút', 112],
      [30, 'Ngày – tháng', 116],
      [31, 'Thực hành và trải nghiệm xem đồng hồ, xem lịch', 119],
      [32, 'Luyện tập chung', 122],
    ],
  },
  {
    number: 7, book: 1, title: 'Ôn tập học kì 1', icon: '📝', lastPage: 137,
    lessons: [
      [33, 'Ôn tập phép cộng, phép trừ trong phạm vi 20, 100', 124],
      [34, 'Ôn tập hình phẳng', 129],
      [35, 'Ôn tập đo lường', 132],
      [36, 'Ôn tập chung', 135],
    ],
  },
  {
    number: 8, book: 2, title: 'Phép nhân, phép chia', icon: '✖️',
    lessons: [
      [37, 'Phép nhân', 4],
      [38, 'Thừa số, tích', 7],
      [39, 'Bảng nhân 2', 9],
      [40, 'Bảng nhân 5', 12],
      [41, 'Phép chia', 15],
      [42, 'Số bị chia, số chia, thương', 18],
      [43, 'Bảng chia 2', 21],
      [44, 'Bảng chia 5', 24],
      [45, 'Luyện tập chung', 27],
    ],
  },
  {
    number: 9, book: 2, title: 'Làm quen với hình khối', icon: '🧊',
    lessons: [
      [46, 'Khối trụ, khối cầu', 34],
      [47, 'Luyện tập chung', 37],
    ],
  },
  {
    number: 10, book: 2, title: 'Các số trong phạm vi 1 000', icon: '💯',
    lessons: [
      [48, 'Đơn vị, chục, trăm, nghìn', 40],
      [49, 'Các số tròn trăm, tròn chục', 43],
      [50, 'So sánh các số tròn trăm, tròn chục', 47],
      [51, 'Số có ba chữ số', 50],
      [52, 'Viết số thành tổng các trăm, chục, đơn vị', 55],
      [53, 'So sánh các số có ba chữ số', 58],
      [54, 'Luyện tập chung', 61],
    ],
  },
  {
    number: 11, book: 2, title: 'Độ dài và đơn vị đo độ dài. Tiền Việt Nam', icon: '📏',
    lessons: [
      [55, 'Đề-xi-mét. Mét. Ki-lô-mét', 65],
      [56, 'Giới thiệu tiền Việt Nam', 71],
      [57, 'Thực hành và trải nghiệm đo độ dài', 73],
      [58, 'Luyện tập chung', 75],
    ],
  },
  {
    number: 12, book: 2, title: 'Phép cộng, phép trừ trong phạm vi 1 000', icon: '🧩',
    lessons: [
      [59, 'Phép cộng (không nhớ) trong phạm vi 1 000', 79],
      [60, 'Phép cộng (có nhớ) trong phạm vi 1 000', 83],
      [61, 'Phép trừ (không nhớ) trong phạm vi 1 000', 87],
      [62, 'Phép trừ (có nhớ) trong phạm vi 1 000', 91],
      [63, 'Luyện tập chung', 97],
    ],
  },
  {
    number: 13, book: 2, title: 'Làm quen với yếu tố thống kê, xác suất', icon: '📊',
    lessons: [
      [64, 'Thu thập, phân loại, kiểm đếm số liệu', 100],
      [65, 'Biểu đồ tranh', 102],
      [66, 'Chắc chắn, có thể, không thể', 106],
      [67, 'Thực hành và trải nghiệm thu thập, phân loại, kiểm đếm số liệu', 108],
    ],
  },
  {
    number: 14, book: 2, title: 'Ôn tập cuối năm', icon: '🏆', lastPage: 138,
    lessons: [
      [68, 'Ôn tập các số trong phạm vi 1 000', 110],
      [69, 'Ôn tập phép cộng, phép trừ trong phạm vi 100', 113],
      [70, 'Ôn tập phép cộng, phép trừ trong phạm vi 1 000', 117],
      [71, 'Ôn tập phép nhân, phép chia', 122],
      [72, 'Ôn tập hình học', 127],
      [73, 'Ôn tập đo lường', 131],
      [74, 'Ôn tập kiểm đếm số liệu và lựa chọn khả năng', 134],
      [75, 'Ôn tập chung', 136],
    ],
  },
];

/** Màu chủ đạo cho từng chủ đề (chỉ phục vụ giao diện). */
const TOPIC_COLORS = ['blue', 'orange', 'green', 'purple', 'pink', 'teal', 'yellow'];

function buildCurriculum() {
  const topics = [];
  const lessons = [];

  RAW_TOPICS.forEach((t, ti) => {
    const topicId = `chu-de-${t.number}`;
    const topicLessons = t.lessons.map(([number, title, page], li) => {
      const next = t.lessons[li + 1];
      const nextTopic = RAW_TOPICS[ti + 1];
      let endPage;
      if (next) endPage = next[2] - 1;
      else if (nextTopic && nextTopic.book === t.book) endPage = nextTopic.lessons[0][2] - 1;
      else endPage = t.lastPage;
      return {
        id: `bai-${number}`,
        number,
        title,
        topicId,
        topicNumber: t.number,
        book: t.book,
        page,
        endPage,
      };
    });

    topics.push({
      id: topicId,
      number: t.number,
      title: t.title,
      icon: t.icon,
      color: TOPIC_COLORS[ti % TOPIC_COLORS.length],
      book: t.book,
      lessonIds: topicLessons.map((l) => l.id),
    });
    lessons.push(...topicLessons);
  });

  return { topics, lessons };
}

export const { topics: TOPICS, lessons: LESSONS } = buildCurriculum();

const lessonMap = new Map(LESSONS.map((l) => [l.id, l]));
const topicMap = new Map(TOPICS.map((t) => [t.id, t]));

export const getLesson = (id) => lessonMap.get(id) || null;
export const getTopic = (id) => topicMap.get(id) || null;
export const getLessonsOfTopic = (topicId) =>
  (topicMap.get(topicId)?.lessonIds || []).map((id) => lessonMap.get(id));

export function getAdjacentLessons(id) {
  const idx = LESSONS.findIndex((l) => l.id === id);
  return {
    prev: idx > 0 ? LESSONS[idx - 1] : null,
    next: idx >= 0 && idx < LESSONS.length - 1 ? LESSONS[idx + 1] : null,
  };
}
