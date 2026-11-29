/**
 * CẤU HÌNH FILE PDF SGK – DỮ LIỆU CHÍNH THỨC
 * -------------------------------------------------------------
 * `pageOffset`: số trang PDF = số trang in + pageOffset.
 * Đã kiểm tra trên file PDF: trang in 4 → trang PDF 5, trang in 139 → trang PDF 140
 * ở cả hai tập ⇒ pageOffset = 1.
 *
 * Bản gốc nằm trong /References, bản dùng cho website được sao chép vào /public/sgk.
 * Đường dẫn file đi theo `base` của Vite (GitHub Pages: /MathKids/sgk/…; chạy dev: /sgk/…).
 * Khi chạy bằng Node (scripts/validate-lessons.mjs) không có import.meta.env → dùng '/'.
 */
const BASE = import.meta.env?.BASE_URL ?? '/';

export const SGK_BOOKS = {
  1: {
    id: 1,
    label: 'Tập một',
    file: `${BASE}sgk/toan2-tap1.pdf`,
    pageOffset: 1,
    totalPdfPages: 142,
  },
  2: {
    id: 2,
    label: 'Tập hai',
    file: `${BASE}sgk/toan2-tap2.pdf`,
    pageOffset: 1,
    totalPdfPages: 142,
  },
};

export const toPdfPage = (bookId, printedPage) => printedPage + SGK_BOOKS[bookId].pageOffset;
export const toPrintedPage = (bookId, pdfPage) => pdfPage - SGK_BOOKS[bookId].pageOffset;

/** Đường dẫn tới trình xem SGK của một bài, có thể kèm trang in cụ thể. */
export const sgkLessonPath = (lessonId, printedPage) =>
  printedPage ? `/sgk/${lessonId}?trang=${printedPage}` : `/sgk/${lessonId}`;
