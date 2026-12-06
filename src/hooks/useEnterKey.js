import { useEffect, useRef } from 'react';

/**
 * PHÍM ENTER = NÚT HÀNH ĐỘNG CHÍNH ĐANG HIỂN THỊ (GĐ 1.1) – quy tắc dùng chung cho các trang làm bài.
 *
 * Hai tầng:
 *  1. Tầng câu hỏi (component tự gắn onKeyDown): Enter trong ô nhập đáp án, hoặc Enter trên phương án ĐÃ chọn
 *     (isAnswerSubmitTarget) → "Kiểm tra" / "Câu sau". Component gọi e.preventDefault() khi đã xử lý.
 *  2. Tầng trang (useEnterKey): Enter khi con trỏ KHÔNG ở trên một nút / ô nhập (vd. vừa bấm chuột ra ngoài, vừa kiểm
 *     tra xong nên ô nhập bị khoá) → hành động chính của trang: kiểm tra, câu tiếp theo, tiếp tục, bắt đầu…
 *
 * Không làm gì khi:
 *  – Enter kèm Shift / Ctrl / Alt / Meta, hoặc đang giữ phím (lặp lại);
 *  – đang gõ bằng bộ gõ (IME, ví dụ bộ gõ tiếng Việt: isComposing / keyCode 229);
 *  – con trỏ ở ô nhập còn sửa được, ô nhiều dòng, ô chọn, vùng soạn thảo (giữ xuống dòng và thao tác sẵn có);
 *  – con trỏ ở một nút / liên kết đang bấm được: trình duyệt tự bấm ĐÚNG nút đó, trang không làm thêm
 *    (tránh một lần Enter kích hoạt hai hành động);
 *  – đang có hộp thoại mở (aria-modal): Enter thuộc về nút đang được chọn trong hộp thoại;
 *  – sự kiện đã được xử lý ở tầng dưới (defaultPrevented);
 *  – vừa có một hành động bằng Enter dưới 350 ms trước (chống bấm đúp).
 * Khi trang đang dùng hook, Enter giữ lặp lại cũng không được bấm liên tục vào nút đang được chọn.
 */

const COOLDOWN_MS = 350;
let lastActionAt = 0;

const EDITABLE = 'input:not([disabled]):not([readonly]):not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]), textarea, select, [contenteditable=""], [contenteditable="true"]';
const INTERACTIVE = 'button:not([disabled]), a[href], summary, input:not([disabled]), [role="button"], [role="link"], [role="tab"], [role="radio"], [role="checkbox"], [role="switch"], [role="menuitem"], [role="option"]';

/** Enter "thường": không kèm phím bổ trợ, không đang gõ bằng bộ gõ (IME), không phải phím giữ lặp lại. */
export function isPlainEnter(e) {
  const ne = e.nativeEvent || e;
  if (e.key !== 'Enter') return false;
  if (ne.isComposing || e.keyCode === 229 || ne.keyCode === 229) return false;
  if (e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return false;
  return !e.repeat && !ne.repeat;
}

/** Ô nhập đáp án, hoặc phương án trắc nghiệm / dấu ĐÃ được chọn: Enter ở đây = nộp câu trả lời. */
export function isAnswerSubmitTarget(el) {
  return !!el?.matches?.('input.num-input, .option.is-selected, .op-btn.is-selected');
}

const isEditable = (el) => !!el?.closest?.(EDITABLE);
const isInteractive = (el) => !!el?.closest?.(INTERACTIVE);
const hasOpenModal = () => !!document.querySelector('[aria-modal="true"]');

/**
 * Đưa con trỏ tới chỗ trả lời của một câu: ô nhập số (gõ được ngay), hoặc phương án ĐÃ chọn (Enter tiếp = nộp).
 * Câu chọn đáp án chưa chọn: chỉ đưa con trỏ tới khung câu hỏi (có viền focus) – KHÔNG đặt lên phương án A,
 * để một lần Enter theo thói quen không vô tình chọn A. Em chọn bằng chuột hoặc phím Tab.
 */
export function focusFirstAnswer(root) {
  if (!root) return false;
  const el = root.querySelector('input.num-input:not([disabled])')
    || root.querySelector('.option.is-selected:not([disabled]), .op-btn.is-selected:not([disabled])')
    || root;
  if (el === root && !root.hasAttribute('tabindex')) root.setAttribute('tabindex', '-1');
  el.focus();
  return true;
}

/**
 * Gắn hành động chính của trang cho phím Enter. `handler(e)` trả về true nếu đã làm một hành động.
 * Handler luôn là bản mới nhất (đọc được state hiện tại) – không cần đưa vào danh sách phụ thuộc.
 */
export function useEnterKey(handler, enabled = true) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    if (!enabled) return undefined;
    const onCapture = (e) => {
      // Giữ phím Enter: không để trình duyệt bấm liên tục vào nút đang được chọn (ô nhiều dòng vẫn xuống dòng bình thường)
      if (e.key === 'Enter' && e.repeat && !e.target?.closest?.('textarea, [contenteditable=""], [contenteditable="true"]')) e.preventDefault();
    };
    const onKeyDown = (e) => {
      if (e.defaultPrevented || !isPlainEnter(e) || hasOpenModal()) return;
      const t = e.target;
      if (isEditable(t) || isInteractive(t)) return;
      if (Date.now() - lastActionAt < COOLDOWN_MS) { e.preventDefault(); return; }
      if (ref.current(e) === true) {
        e.preventDefault();
        lastActionAt = Date.now();
      }
    };
    window.addEventListener('keydown', onCapture, true);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onCapture, true);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [enabled]);
}

/** Đánh dấu vừa có hành động bằng Enter ở tầng câu hỏi (để tầng trang chống bấm đúp). */
export function noteEnterAction() {
  lastActionAt = Date.now();
}
