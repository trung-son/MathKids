import { useState } from 'react';
import QuestionView from '../exercises/QuestionView.jsx';
import LessonFigure from './LessonFigure.jsx';
import AssumedBadge from './AssumedBadge.jsx';
import { checkAnswer, isAnswered, answerText } from '../../services/exerciseGenerator.js';

/**
 * Một câu hỏi "kiểm tra hiểu bài" trong trang bài học:
 * làm → Kiểm tra → xem giải thích → có thể làm lại.
 */
export default function QuizItem({ question, label, previous, onResult }) {
  const [response, setResponse] = useState(undefined);
  const [result, setResult] = useState(null); // null | true | false
  const [matchActive, setMatchActive] = useState(null);
  const [showHint, setShowHint] = useState(false);

  const check = () => {
    const ok = checkAnswer(question, response);
    setResult(ok);
    setMatchActive(null);
    onResult?.(ok);
  };
  const retry = () => {
    setResponse(undefined);
    setResult(null);
    setShowHint(false);
  };

  return (
    <div className={`quiz ${result === true ? 'is-ok' : result === false ? 'is-bad' : ''}`}>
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
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShowHint(true)} disabled={showHint}>
                💡 Gợi ý
              </button>
            ) : <span />}
            <button type="button" className="btn btn--accent btn--sm" onClick={check} disabled={!isAnswered(question, response)}>
              Kiểm tra
            </button>
          </>
        ) : (
          <>
            <div className="quiz__feedback">
              <strong>{result ? 'Đúng rồi! Giỏi quá! 🎉' : 'Chưa đúng, em xem lại nhé! 💪'}</strong>
              {!result && <div className="small">Đáp án: <strong>{answerText(question)}</strong></div>}
              {question.explain && <div className="small">{question.explain}</div>}
            </div>
            <button type="button" className="btn btn--ghost btn--sm" onClick={retry}>↺ Làm lại</button>
          </>
        )}
      </div>
    </div>
  );
}
