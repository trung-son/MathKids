import { useEffect, useId, useRef, useState } from 'react';
import { useAiThread } from '../../context/AiContext.jsx';
import { aiErrorInfo } from '../../domain/ai/errors.js';
import { MAX_QUESTION_CHARS, charLength, hasPersonalInfo, prepareQuestion } from '../../domain/ai/text.js';
import AiThread from './AiThread.jsx';
import AiGate from './AiGate.jsx';
import { AI_USER_DAILY_LIMIT } from './aiConstants.js';

/** Đếm lùi (cập nhật giao diện) tới thời điểm `until`. */
function useTicker(until) {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (until <= Date.now()) return undefined;
    const id = setInterval(() => {
      setTick((n) => n + 1);
      if (Date.now() >= until) clearInterval(id);
    }, 250);
    return () => clearInterval(id);
  }, [until]);
}

/**
 * KHUNG HỎI ĐÁP VỚI TRỢ LÝ AI.
 *  – Enter = gửi; Shift + Enter = xuống dòng; đang gõ bằng bộ gõ tiếng Việt (IME) thì Enter chỉ chốt chữ, không gửi;
 *    giữ phím Enter không gửi lặp lại. Ô nhập là textarea nên useEnterKey của các trang làm bài bỏ qua (không ảnh hưởng).
 *  – Mỗi lúc một câu hỏi, cách nhau ≥ 3 giây (nút Gửi tự khoá, hiện số giây chờ).
 *  – Tối đa 500 kí tự; email / số điện thoại được che trước khi gửi (có nhắc em).
 *  – Khách / chưa bật AI: hiện lời mời đăng nhập thay cho ô nhập – không gửi gì.
 *
 * @param {{ threadId: string, mode: string, buildRequest?: (q: string) => object, label?: string, placeholder?: string,
 *           suggestions?: string[], emptyTitle?: string, emptyText?: string, children?: any }} props
 */
export default function AiChat({ threadId, mode, buildRequest, label = 'Câu hỏi của em', placeholder = 'Em muốn hỏi gì?', suggestions = [], emptyTitle, emptyText, children }) {
  const ai = useAiThread(threadId);
  const [text, setText] = useState('');
  const [note, setNote] = useState(null);
  const inputRef = useRef(null);
  const logRef = useRef(null);
  const inputId = useId();
  const hintId = useId();
  useTicker(ai.cooldownUntil);

  const waitSec = Math.max(0, Math.ceil((ai.cooldownUntil - Date.now()) / 1000));
  const len = charLength(text);
  const over = len > MAX_QUESTION_CHARS;
  const canSend = ai.available && !ai.busy && !over && text.trim() !== '' && waitSec === 0;

  // Tin mới → cuộn khung trò chuyện (không cuộn cả trang)
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [ai.messages]);

  const submit = () => {
    if (!ai.available) return;
    const q = prepareQuestion(text);
    if (!q) { setNote(aiErrorInfo('empty')); return; }
    if (charLength(q) > MAX_QUESTION_CHARS) { setNote(aiErrorInfo('too_long')); return; }
    const r = ai.send(threadId, buildRequest ? buildRequest(q) : { mode, message: q });
    if (!r.ok) { setNote(aiErrorInfo(r.code, { retryAfter: r.retryAfter })); return; }
    setNote(null);
    setText('');
  };

  const onKeyDown = (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.nativeEvent.isComposing || e.keyCode === 229) return; // bộ gõ đang soạn chữ: Enter chỉ chốt chữ
    e.preventDefault();
    // Giữ phím, hoặc ô đang trống (vd. Enter thêm lần nữa ngay sau khi gửi): không làm gì, không nhắc
    if (e.repeat || !text.trim()) return;
    submit();
  };

  const retry = (id) => {
    const r = ai.retry(threadId, id);
    setNote(r.ok ? null : aiErrorInfo(r.code, { retryAfter: r.retryAfter }));
  };

  const pick = (s) => {
    setText(s);
    setNote(null);
    inputRef.current?.focus();
  };

  return (
    <div className="ai-chat">
      {children}
      <div className="ai-chat__log" ref={logRef} role="log" aria-live="polite" aria-label="Cuộc trò chuyện với Trợ lý AI">
        {ai.messages.length ? (
          <AiThread messages={ai.messages} onRetry={retry} onCancel={ai.cancel} />
        ) : (
          <div className="ai-chat__empty">
            <span className="ai-chat__empty-icon" aria-hidden="true">🤖</span>
            {emptyTitle && <p className="ai-chat__empty-title">{emptyTitle}</p>}
            {emptyText && <p className="muted small">{emptyText}</p>}
            {suggestions.length > 0 && (
              ai.available ? (
                <div className="chips ai-suggest" role="group" aria-label="Câu hỏi gợi ý">
                  {suggestions.map((s) => <button key={s} type="button" className="chip" onClick={() => pick(s)}>{s}</button>)}
                </div>
              ) : (
                <ul className="ai-suggest-list small muted">{suggestions.map((s) => <li key={s}>{s}</li>)}</ul>
              )
            )}
          </div>
        )}
      </div>

      {!ai.available ? (
        <AiGate reason={ai.reason} />
      ) : (
        <form className="ai-chat__form" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <label htmlFor={inputId} className="sr-only">{label}</label>
          <textarea
            id={inputId}
            ref={inputRef}
            className="ai-chat__input"
            rows={2}
            value={text}
            placeholder={placeholder}
            onChange={(e) => { setText(e.target.value); if (note) setNote(null); }}
            onKeyDown={onKeyDown}
            aria-describedby={hintId}
            aria-invalid={over || undefined}
            enterKeyHint="send"
            autoComplete="off"
            spellCheck={false}
          />
          {hasPersonalInfo(text) && (
            <p className="ai-chat__privacy small" role="note">🔒 Em đừng gửi email hay số điện thoại nhé – MathKids sẽ tự che đi trước khi gửi.</p>
          )}
          {note && <p className={`ai-chat__note small ai-note--${note.tone}`} role="alert">{note.text}</p>}
          <div className="ai-chat__bar">
            <span id={hintId} className="small muted ai-chat__hint">
              <span className="ai-chat__keys">Enter để gửi · Shift + Enter để xuống dòng · </span>
              {ai.quota ? `Hôm nay còn ${ai.quota.remaining}/${ai.quota.limit} lượt` : `Mỗi ngày ${AI_USER_DAILY_LIMIT} lượt hỏi`}
            </span>
            <span className={`ai-chat__count small ${over ? 'is-over' : ''}`} aria-live={over ? 'polite' : 'off'}>
              {len}/{MAX_QUESTION_CHARS}
            </span>
            {ai.messages.length > 0 && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => { ai.clear(threadId); setNote(null); }}>🗑️ Xoá</button>
            )}
            {ai.sending ? (
              <button type="button" className="btn btn--ghost btn--sm" onClick={ai.cancel}>⏹ Dừng</button>
            ) : (
              <button type="submit" className="btn btn--explore btn--sm" disabled={!canSend}>
                {waitSec > 0 && !ai.busy ? `Đợi ${waitSec} giây` : 'Gửi ➤'}
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
