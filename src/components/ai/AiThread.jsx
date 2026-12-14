import { Link, useLocation } from 'react-router-dom';
import AiRichText from './AiRichText.jsx';

/** Câu trả lời của trợ lý ở mọi trạng thái: đang nghĩ / xong / lỗi / em đã dừng. */
export function AiReply({ message, onRetry, onCancel }) {
  const location = useLocation();
  if (message.status === 'pending') {
    return (
      <div className="ai-bubble ai-bubble--typing" role="status">
        <span className="ai-dots" aria-hidden="true"><i /><i /><i /></span>
        <span>Trợ lý đang suy nghĩ…</span>
        {onCancel && <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>⏹ Dừng</button>}
      </div>
    );
  }
  if (message.status === 'done') {
    return <div className="ai-bubble"><AiRichText text={message.text} /></div>;
  }
  const err = message.error;
  const stopped = message.status === 'stopped';
  return (
    <div className={`ai-bubble ai-bubble--${stopped ? 'stopped' : err?.tone || 'error'}`} role={stopped ? undefined : 'alert'}>
      <p>{stopped ? 'Em đã dừng câu trả lời.' : err?.text || 'Trợ lý AI đang gặp lỗi.'}</p>
      <div className="row">
        {(stopped || err?.retry) && onRetry && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => onRetry(message.id)}>↻ {stopped ? 'Hỏi lại' : 'Thử lại'}</button>
        )}
        {err?.action === 'login' && (
          <Link className="btn btn--accent btn--sm" to="/dang-nhap" state={{ from: location.pathname + location.search }}>Đăng nhập</Link>
        )}
      </div>
    </div>
  );
}

/** Danh sách tin nhắn của một cuộc trò chuyện. */
export default function AiThread({ messages, onRetry, onCancel }) {
  return (
    <ol className="ai-thread">
      {messages.map((m) => (
        <li key={m.id} className={`ai-msg ai-msg--${m.role === 'user' ? 'user' : 'bot'}`}>
          {m.role === 'user' ? (
            <>
              <span className="sr-only">Em hỏi:</span>
              <div className="ai-bubble ai-bubble--user">{m.text}</div>
            </>
          ) : (
            <>
              <span className="ai-avatar" aria-hidden="true">🤖</span>
              <span className="sr-only">Trợ lý trả lời:</span>
              <AiReply message={m} onRetry={onRetry} onCancel={onCancel} />
            </>
          )}
        </li>
      ))}
    </ol>
  );
}
