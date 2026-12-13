import { useLayoutEffect, useRef } from 'react';

const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * BÀN PHÍM TRONG HỘP THOẠI ĐANG MỞ (đợt cuối GĐ 1) – dùng cho hộp xác nhận "Nộp bài nhé?".
 *
 *  – Khi mở: đưa tiêu điểm vào hộp, vào phần tử có [data-autofocus] (nếu không có: phần tử bấm được đầu tiên).
 *  – Tab / Shift+Tab chỉ xoay vòng giữa các nút trong hộp; tiêu điểm lọt ra ngoài thì được đưa lại vào hộp.
 *    Vì tiêu điểm luôn ở trong hộp, phím bấm không tới được các phần tử phía sau (câu hỏi, nút chuyển câu…).
 *    Ô nhập phía sau mất hẳn tiêu điểm và con trỏ gõ chữ ngoài hộp bị xoá, nên bộ gõ (IME), bàn phím ảo hay nhập bằng
 *    giọng nói cũng không chèn được chữ vào câu trả lời phía sau.
 *  – Esc: gọi onClose (bỏ qua khi bộ gõ đang soạn chữ).
 *  – Khi đóng: trả tiêu điểm về phần tử đã mở hộp (openerRef; không có thì là phần tử đang có tiêu điểm lúc mở),
 *    nếu phần tử đó vẫn còn trên trang.
 *  – Không tự bấm nút nào: Enter / Space vẫn chỉ bấm đúng nút đang có tiêu điểm (trình duyệt tự xử lý).
 *
 * @param {boolean} open                       hộp đang mở
 * @param {{ current: HTMLElement|null }} boxRef  khung hộp thoại (nên có tabIndex={-1})
 * @param {() => void} onClose                 đóng hộp (Esc)
 * @param {{ current: Element|null }} [openerRef] phần tử đã mở hộp – ghi lại lúc mở (Safari không đặt tiêu điểm lên nút khi bấm chuột)
 */
export function useModalFocus(open, boxRef, onClose, openerRef) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useLayoutEffect(() => {
    const box = open ? boxRef.current : null;
    if (!box) return undefined;
    const opener = openerRef?.current || document.activeElement;
    const items = () => [...box.querySelectorAll(FOCUSABLE)].filter((el) => el.getClientRects().length > 0);
    const initial = () => box.querySelector('[data-autofocus]') || items()[0] || box;
    // Đưa tiêu điểm vào hộp. Ô nhập phía sau phải mất tiêu điểm hẳn và con trỏ gõ chữ (vùng chọn) ngoài hộp phải bị xoá:
    // nếu không, bộ gõ (IME), bàn phím ảo hay nhập bằng giọng nói vẫn chèn được chữ vào ô nhập phía sau hộp.
    const moveIn = () => {
      const a = document.activeElement;
      if (a && a !== document.body && !box.contains(a) && typeof a.blur === 'function') a.blur();
      initial().focus({ preventScroll: true });
      const sel = window.getSelection?.();
      if (sel && sel.rangeCount > 0 && !box.contains(sel.anchorNode)) sel.removeAllRanges();
    };
    moveIn();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (e.isComposing || e.keyCode === 229) return;
        e.preventDefault();
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const list = items();
      e.preventDefault();
      if (!list.length) { box.focus({ preventScroll: true }); return; }
      const i = list.indexOf(document.activeElement);
      // Tiêu điểm đang ở khung hộp (hoặc ngoài hộp): Tab → nút đầu, Shift+Tab → nút cuối
      const next = i < 0
        ? (e.shiftKey ? list[list.length - 1] : list[0])
        : list[(i + (e.shiftKey ? -1 : 1) + list.length) % list.length];
      next.focus({ preventScroll: true });
    };
    const onFocusIn = (e) => {
      if (!box.contains(e.target)) moveIn();
    };
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('focusin', onFocusIn);
      if (opener && opener !== document.body && opener.isConnected && typeof opener.focus === 'function') opener.focus({ preventScroll: true });
    };
  }, [open, boxRef, openerRef]);
}
