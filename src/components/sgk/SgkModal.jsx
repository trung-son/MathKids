import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import SgkReader, { useSgkPage } from './SgkReader.jsx';

/**
 * CỬA SỔ NỔI SGK – mở ngay trên trang bài học (không chuyển trang), dùng chung trình đọc SgkReader.
 * – Đóng: nút ×, phím Esc, bấm vào nền tối bên ngoài cửa sổ (bấm bên trong không đóng).
 * – Khi mở: khoá cuộn trang nền; khi đóng: trả quyền cuộn, giữ nguyên vị trí cuộn, đưa tiêu điểm về nút đã mở.
 * – Không ghi nhận hoàn thành gì; trang đang xem là trạng thái riêng của cửa sổ.
 * @param {{ lesson: object, initialPage?: number, onClose: () => void }} props
 */
export default function SgkModal({ lesson, initialPage, onClose }) {
  const [requested, setRequested] = useState(Number.isInteger(initialPage) ? initialPage : lesson.page);
  const { book, page, minPrinted, maxPrinted, setNumPages } = useSgkPage(lesson, requested);
  const closeRef = useRef(null);
  const downOnBackdrop = useRef(false);

  // Khoá cuộn nền; đưa tiêu điểm vào nút đóng; khi đóng trả tiêu điểm về chỗ cũ
  useEffect(() => {
    const opener = document.activeElement;
    document.body.classList.add('no-scroll');
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.classList.remove('no-scroll');
      if (opener && typeof opener.focus === 'function' && document.contains(opener)) opener.focus({ preventScroll: true });
    };
  }, []);

  // Esc: đóng cửa sổ (chỉ khi đang mở – component chỉ tồn tại khi mở)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return createPortal(
    <div
      className="modal sgk-modal"
      data-testid="sgk-modal"
      onMouseDown={(e) => { downOnBackdrop.current = e.target === e.currentTarget; }}
      onClick={(e) => { if (e.target === e.currentTarget && downOnBackdrop.current) onClose(); }}
    >
      <div className="sgk-modal__box" role="dialog" aria-modal="true" aria-labelledby="sgk-modal-title">
        <header className="sgk-modal__head">
          <div className="sgk-modal__title">
            <small className="muted">Toán 2 – {book.label} · SGK trang {lesson.page}–{lesson.endPage}</small>
            <h2 id="sgk-modal-title">Bài {lesson.number}. {lesson.title}</h2>
          </div>
          <button ref={closeRef} type="button" className="icon-btn sgk-modal__close" onClick={onClose} aria-label="Đóng sách giáo khoa" title="Đóng (Esc)">×</button>
        </header>
        <SgkReader
          lesson={lesson}
          page={page}
          minPrinted={minPrinted}
          maxPrinted={maxPrinted}
          goTo={setRequested}
          onNumPages={setNumPages}
          allowFullscreen={false}
          inputId="sgk-modal-page"
          className="sgk-modal__reader"
        />
      </div>
    </div>,
    document.body,
  );
}
