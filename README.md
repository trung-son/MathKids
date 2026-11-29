# MathKids – Website học Toán lớp 2

Website học Toán lớp 2 theo Chương trình GDPT 2018, bám sát SGK **Toán 2 – Kết nối tri thức với cuộc sống** (NXB Giáo dục Việt Nam).

## Chạy dự án

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # bản production trong /dist
npm run preview  # xem thử bản build
```

## Cấu trúc thư mục

```
References/                 PDF SGK gốc (không chỉnh sửa)
public/sgk/                 Bản sao PDF dùng cho trình xem SGK
src/
  data/
    curriculum.js           ✅ CHÍNH THỨC – 14 chủ đề, 75 bài, số trang (theo mục lục SGK)
    sgk.js                  ✅ CHÍNH THỨC – file PDF + độ lệch trang (trang PDF = trang in + 1)
    lessonContent.js        Nội dung kiến thức từng bài (hiện để trống – chờ xác minh)
    navigation.js, achievements.js
    sample/                 🧪 DỮ LIỆU MẪU
      skills.js             Bộ sinh câu hỏi tự động + ánh xạ bài → kĩ năng
      exerciseTypes.js      7 dạng bài tập
      tests.js              Cấu hình các loại kiểm tra (phạm vi ước lượng)
      games.js              Danh sách trò chơi (chưa phát triển)
  services/                 exerciseGenerator (sinh + chấm), storage (LocalStorage), pdfService (pdf.js)
  context/ProgressContext   Tiến độ học tập dùng chung toàn app
  components/               layout/, ui/, curriculum/, exercises/, games/, sgk/, illustrations/
  pages/                    Mỗi trang một file
  styles/                   tokens.css (design system), global, components, layout, pages, exercises
```

## Nguyên tắc dữ liệu

- Chỉ `curriculum.js` và `sgk.js` là dữ liệu đã đối chiếu với SGK.
- Mọi thứ trong `src/data/sample/` là dữ liệu mẫu và được gắn nhãn 🧪 trên giao diện.
- Nội dung kiến thức chỉ hiển thị khi một bài trong `lessonContent.js` có `verified: true`.
  Xem chú thích đầu file để biết cấu trúc.
