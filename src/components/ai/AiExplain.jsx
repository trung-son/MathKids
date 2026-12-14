import { useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAiOptional, useAiThread } from '../../context/AiContext.jsx';
import { useModalFocus } from '../../hooks/useModalFocus.js';
import { buildExplainRequest, questionToPlain } from '../../domain/ai/payloads.js';
import { aiErrorInfo } from '../../domain/ai/errors.js';
import { answerText, responseText } from '../../services/exerciseGenerator.js';
import { AiReply } from './AiThread.jsx';
import AiGate from './AiGate.jsx';
import { AI_DISCLAIMER } from './aiConstants.js';

const ASK_TEXT = 'Vì sao đáp án của em chưa đúng?';

function safeKey(x) {
  try { return JSON.stringify(x) ?? ''; } catch { return ''; }
}

/**
 * Nút "🤖 Hỏi AI vì sao sai" – đặt cạnh phản hồi của câu làm sai (bài học, luyện tập, kết quả kiểm tra).
 *  – Đáp án đúng hiển thị luôn lấy từ MathKids (answerText); AI chỉ giải thích, KHÔNG đổi đáp án / điểm / tiến độ.
 *  – Bấm nút = em chủ động hỏi → gửi một yêu cầu (nếu đã đăng nhập); mở lại hộp cho cùng câu không hỏi lại.
 *  – Khách: hộp hiện lời mời đăng nhập, không gửi gì. AI chưa được bật (thiếu cấu hình) → không hiện nút.
 */
export function AskAiWrongButton({ question, response, lessonTitle, source = 'practice', className = '' }) {
  const ai = useAiOptional();
  const [open, setOpen] = useState(false);
  const openerRef = useRef(null);
  const threadId = useMemo(() => `explain:${source}:${question?.id ?? ''}:${safeKey(question?.prompt)}:${safeKey(response)}`, [source, question, response]);
  if (!ai?.configured || !question) return null;

  const request = () => ({ ...buildExplainRequest({ question, response, lessonTitle, source }), display: ASK_TEXT });
  const onClick = () => {
    if (ai.available && !(ai.threads[threadId] || []).length) ai.send(threadId, request());
    setOpen(true);
  };

  return (
    <>
      <button ref={openerRef} type="button" className={`btn btn--ghost btn--sm ai-why-btn ${className}`} onClick={onClick}>
        <span aria-hidden="true">🤖</span> Hỏi AI vì sao sai
      </button>
      {open && (
        <AiExplainDialog
          threadId={threadId}
          question={question}
          response={response}
          request={request}
          openerRef={openerRef}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

function AiExplainDialog({ threadId, question, response, request, openerRef, onClose }) {
  const ai = useAiThread(threadId);
  const boxRef = useRef(null);
  const titleId = useId();
  const [note, setNote] = useState(null);
  useModalFocus(true, boxRef, onClose, openerRef);

  const reply = ai.messages.filter((m) => m.role === 'assistant').at(-1);
  const result = (r) => setNote(r.ok ? null : aiErrorInfo(r.code, { retryAfter: r.retryAfter }));

  return createPortal(
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={onClose}>
      <div className="modal__box modal__box--wide card ai-explain" ref={boxRef} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        <div className="ai-explain__head">
          {/* Tiêu điểm ở tiêu đề: Enter không tự bấm nút nào trong hộp */}
          <h2 id={titleId} tabIndex={-1} data-autofocus><span aria-hidden="true">🤖</span> Vì sao chưa đúng?</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Đóng">✕</button>
        </div>
        <dl className="ai-facts">
          <div><dt>Câu hỏi</dt><dd className="ai-facts__q">{questionToPlain(question)}</dd></div>
          <div><dt>Em trả lời</dt><dd>{responseText(question, response)}</dd></div>
          <div>
            <dt>Đáp án đúng</dt>
            <dd><strong>{answerText(question)}</strong> <span className="badge badge--official">✅ MathKids</span></dd>
          </div>
        </dl>
        <div className="ai-explain__answer">
          {!ai.available ? (
            <AiGate reason={ai.reason} compact />
          ) : reply ? (
            <AiReply message={reply} onRetry={(id) => result(ai.retry(threadId, id))} onCancel={ai.cancel} />
          ) : (
            <div className="row">
              <button type="button" className="btn btn--explore btn--sm" onClick={() => result(ai.send(threadId, request()))}>
                🤖 Hỏi Trợ lý AI
              </button>
            </div>
          )}
          {note && <p className={`small ai-note--${note.tone}`} role="alert">{note.text}</p>}
        </div>
        <p className="small muted ai-explain__disclaimer">{AI_DISCLAIMER}</p>
        <div className="row ai-explain__foot">
          <button type="button" className="btn btn--sm" onClick={onClose}>Đóng</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
