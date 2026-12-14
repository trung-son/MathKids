import { useRef, useState } from 'react';
import QuestionView from '../exercises/QuestionView.jsx';
import LessonFigure from './LessonFigure.jsx';
import AssumedBadge from './AssumedBadge.jsx';
import { checkAnswer, isAnswered, answerText } from '../../services/exerciseGenerator.js';
import { isPlainEnter, isAnswerSubmitTarget, noteEnterAction } from '../../hooks/useEnterKey.js';
import { AskAiWrongButton } from '../ai/AiExplain.jsx';

/**
 * Một câu hỏi "kiểm tra hiểu bài" trong trang bài học:
 * làm → Kiểm tra → xem giải thích → có thể làm lại.
 * Phím Enter trong ô nhập đáp án, hoặc trên phương án đã chọn = bấm "Kiểm tra" (cùng hàm check, chỉ khi nút Kiểm tra
 * đang bấm được). Sau khi kiểm tra, Enter tiếp theo do trang bài học xử lý (câu chưa làm kế tiếp hoặc "Tiếp tục").
 * ai (tuỳ chọn) = { source, lessonTitle }: câu làm sai có thêm nút "🤖 Hỏi AI vì sao sai" (chỉ hiện khi Trợ lý AI đã bật;
 * AI chỉ giải thích – đáp án, kết quả chấm và tiến độ vẫn do MathKids quyết định).
 */
export default function QuizItem({ question, label, previous, onResult, ai }) {
  const [response, setResponse] = useState(undefined);
  const [result, setResult] = useState(null); // null | true | false
  const [matchActive, setMatchActive] = useState(null);
  const [showHint, setShowHint] = useState(false);
  // Chống chấm hai lần (Enter liên tục / bấm nhanh) trước khi giao diện kịp chuyển sang "Làm lại"
  const checkedRef = useRef(false);

  const check = () => {
    if (checkedRef.current) return;
    checkedRef.current = true;
    const ok = checkAnswer(question, response);
    setResult(ok);
    setMatchActive(null);
    onResult?.(ok);
  };
  const retry = () => {
    checkedRef.current = false;
    setResponse(undefined);
    setResult(null);
    setShowHint(false);
  };

  // Enter trong ô nhập đáp án của câu này, hoặc trên phương án đã chọn → giống bấm "Kiểm tra".
  // Không đang gõ bằng bộ gõ (IME), không phải phím giữ lặp lại; chưa trả lời thì không làm gì.
  const onKeyDown = (e) => {
    if (!isPlainEnter(e) || !isAnswerSubmitTarget(e.target)) return;
    if (result != null || !isAnswered(question, response)) return;
    e.preventDefault(); // phương án đã chọn: không để trình duyệt bấm lại phương án
    check();
    noteEnterAction();
  };

  return (
    <div className={`quiz ${result === true ? 'is-ok' : result === false ? 'is-bad' : ''}`} onKeyDown={onKeyDown}>
      <div className="quiz__head">
        {label && <span className="quiz__label">{label}</span>}
        {question.assumed && <AssumedBadge />}
        {result == null && previous != null && (
          <span className={`badge ${previous ? 'badge--done' : 'badge--muted'}`}>
            {previous ? '✓ Lần trước làm đúng' : 'Lần trước chưa đúng'}
          </span>
        )}
      </div>
      {question.figure && <LessonFigure figure={question.figure} />}
      <QuestionView
        question={question}
        value={response}
        onChange={setResponse}
        locked={result != null}
        matchActive={matchActive}
        setMatchActive={setMatchActive}
      />
      {showHint && question.hint && result == null && <p className="quiz__hint">💡 {question.hint}</p>}

      <div className="quiz__foot" aria-live="polite">
        {result == null ? (
          <>
            {question.hint ? (
              <button key="hint" type="button" className="btn btn--ghost btn--sm" onClick={() => setShowHint(true)} disabled={showHint}>
                💡 Gợi ý
              </button>
            ) : <span key="hint" />}
            {/* key riêng: "Kiểm tra" và "Làm lại" là hai phần tử khác nhau → không có hiệu ứng chuyển màu giữa hai nút */}
            <button key="check" type="button" className="btn btn--accent btn--sm quiz__check" onClick={check} disabled={!isAnswered(question, response)}>
              Kiểm tra
            </button>
          </>
        ) : (
          <>
            <div key="feedback" className="quiz__feedback">
              <strong>{result ? 'Đúng rồi! Giỏi quá! 🎉' : 'Chưa đúng, em xem lại nhé! 💪'}</strong>
              {!result && <div className="small">Đáp án: <strong>{answerText(question)}</strong></div>}
              {question.explain && <div className="small">{question.explain}</div>}
              {!result && ai && (
                <AskAiWrongButton question={question} response={response} lessonTitle={ai.lessonTitle} source={ai.source || 'lesson'} className="quiz__ai" />
              )}
            </div>
            <button key="retry" type="button" className="btn btn--ghost btn--sm quiz__retry" onClick={retry}>↺ Làm lại</button>
          </>
        )}
      </div>
    </div>
  );
}
