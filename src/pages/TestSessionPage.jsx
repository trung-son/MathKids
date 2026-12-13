import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { getTestKind, lessonsForKind } from '../data/sample/tests.js';
import { getLesson, getTopic, getLessonsOfTopic } from '../data/curriculum.js';
import { generateQuestions, checkAnswer, isAnswered } from '../services/exerciseGenerator.js';
import { useProgress } from '../context/ProgressContext.jsx';
import { formatDuration } from '../utils/text.js';
import QuestionView from '../components/exercises/QuestionView.jsx';
import { EmptyState } from '../components/ui/StateView.jsx';
import { SampleBadge } from '../components/ui/DataBadge.jsx';
import { useEnterKey, isPlainEnter, isAnswerSubmitTarget, focusFirstAnswer, noteEnterAction } from '../hooks/useEnterKey.js';
import { useModalFocus } from '../hooks/useModalFocus.js';

function resolveScope(kind, params) {
  if (!kind) return null;
  if (kind.needs === 'lesson') {
    const l = getLesson(params.get('bai'));
    return l ? { title: `Bài ${l.number}. ${l.title}`, lessonIds: [l.id] } : null;
  }
  if (kind.needs === 'topic') {
    const t = getTopic(params.get('chuDe'));
    return t ? { title: `Chủ đề ${t.number}. ${t.title}`, lessonIds: getLessonsOfTopic(t.id).map((l) => l.id) } : null;
  }
  return { title: kind.desc, lessonIds: lessonsForKind(kind) };
}

export default function TestSessionPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { saveTestResult, newId } = useProgress();
  // GĐ 3: số câu chọn được (?so=10…30); thời gian làm bài tăng/giảm theo tỉ lệ số câu
  const baseKind = getTestKind(params.get('loai'));
  const soParam = Math.min(30, Math.max(5, Number(params.get('so')) || 0));
  const soRaw = params.get('so');
  const kind = useMemo(
    () => (baseKind && soRaw ? { ...baseKind, count: soParam, minutes: Math.max(5, Math.round((baseKind.minutes * soParam) / baseKind.count)) } : baseKind),
    [baseKind, soRaw, soParam],
  );
  const scope = resolveScope(kind, params);

  const [phase, setPhase] = useState('intro'); // intro | running
  const [seed] = useState(() => Date.now());
  const questions = useMemo(
    () => (kind && scope ? generateQuestions({ lessonIds: scope.lessonIds, count: kind.count, seed }) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [params.toString(), seed],
  );

  const [index, setIndex] = useState(0);
  const [responses, setResponses] = useState({});
  const [matchActive, setMatchActive] = useState(null);
  const [remaining, setRemaining] = useState((kind?.minutes || 0) * 60);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const startedAt = useRef(0);
  const submitted = useRef(false);

  const submit = useCallback(() => {
    if (submitted.current) return;
    submitted.current = true;
    const details = questions.map((q) => ({ q, response: responses[q.id] ?? null, correct: checkAnswer(q, responses[q.id]) }));
    const correct = details.filter((d) => d.correct).length;
    const result = {
      // GĐ 2: thêm phần ngẫu nhiên – hai thiết bị nộp bài cùng một mili giây không còn trùng ID (trước: chỉ theo thời gian)
      id: `kt-${Date.now().toString(36)}-${String(newId()).replace(/[^a-z0-9]/gi, '').slice(0, 8)}`,
      kindId: kind.id,
      title: kind.label,
      scopeTitle: scope.title,
      query: params.toString(),
      total: questions.length,
      correct,
      score: Math.round((correct / questions.length) * 10),
      durationSec: Math.min(kind.minutes * 60, Math.round((Date.now() - startedAt.current) / 1000)),
      timeLimitSec: kind.minutes * 60,
      finishedAt: Date.now(),
      details,
      isSample: true,
    };
    saveTestResult(result);
    navigate(`/kiem-tra/ket-qua/${result.id}`, { replace: true });
  }, [questions, responses, kind, scope, params, saveTestResult, newId, navigate]);

  // Đồng hồ đếm ngược
  useEffect(() => {
    if (phase !== 'running') return undefined;
    const t = setInterval(() => {
      const left = kind.minutes * 60 - Math.floor((Date.now() - startedAt.current) / 1000);
      setRemaining(Math.max(0, left));
    }, 500);
    return () => clearInterval(t);
  }, [phase, kind]);

  // Hết giờ → tự nộp bài
  useEffect(() => {
    if (phase === 'running' && remaining <= 0) submit();
  }, [phase, remaining, submit]);

  // Cảnh báo khi rời trang giữa chừng
  useEffect(() => {
    if (phase !== 'running') return undefined;
    const h = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [phase]);

  const start = () => {
    startedAt.current = Date.now();
    setRemaining(kind.minutes * 60);
    setPhase('running');
  };

  /* Phím Enter = nút chính đang hiển thị: "Bắt đầu làm bài" → "Câu sau" → (câu cuối) MỞ hộp xác nhận nộp bài.
     Không bao giờ tự nộp: trong hộp xác nhận, nút được chọn sẵn vẫn là "Làm tiếp" như trước.
     Câu chưa trả lời: Enter chỉ đưa con trỏ tới chỗ trả lời (không bỏ qua câu). */
  const cardRef = useRef(null);
  const enterAction = useRef(() => false);
  const focusAfterEnter = useRef(false);
  useEnterKey(() => enterAction.current(), !!(kind && scope && questions.length));
  useEffect(() => {
    if (!focusAfterEnter.current) return;
    focusAfterEnter.current = false;
    focusFirstAnswer(cardRef.current);
  }, [index, phase]);

  /* Hộp xác nhận nộp bài (đợt cuối GĐ 1): mở → tiêu điểm vào "Làm tiếp" (Enter = làm tiếp, không nộp);
     Tab / Shift+Tab chỉ đi trong hộp; Esc hoặc bấm ra nền = "Làm tiếp"; đóng → tiêu điểm về chỗ đã mở hộp.
     Logic nộp bài (submit) không đổi. */
  const confirmBoxRef = useRef(null);
  const confirmOpener = useRef(null);
  const lastSubmitRef = useRef(null); // nút "Nộp bài 🏁" ở câu cuối: nơi trả tiêu điểm khi hộp được mở bằng Enter lúc chưa có tiêu điểm
  const openConfirm = (opener) => {
    const active = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
    confirmOpener.current = opener || active || lastSubmitRef.current;
    setConfirmOpen(true);
  };
  const closeConfirm = useCallback(() => setConfirmOpen(false), []);
  useModalFocus(confirmOpen, confirmBoxRef, closeConfirm, confirmOpener);

  if (!kind || !scope) {
    return (
      <EmptyState
        icon="🧐"
        title="Không tìm thấy bài kiểm tra"
        text="Đường dẫn bài kiểm tra không hợp lệ hoặc thiếu bài học/chủ đề."
        action={<Link to="/kiem-tra" className="btn">Chọn bài kiểm tra</Link>}
      />
    );
  }
  if (!questions.length) {
    return (
      <EmptyState
        icon="🗂️"
        title="Chưa có câu hỏi"
        text="Phạm vi này chưa có câu hỏi mẫu để tạo đề."
        action={<Link to="/kiem-tra" className="btn">Chọn bài khác</Link>}
      />
    );
  }

  enterAction.current = () => {
    if (phase === 'intro') { focusAfterEnter.current = true; start(); return true; }
    const cur = questions[index];
    if (!isAnswered(cur, responses[cur.id])) return focusFirstAnswer(cardRef.current);
    if (index < questions.length - 1) {
      focusAfterEnter.current = true;
      setIndex(index + 1);
      setMatchActive(null);
      return true;
    }
    openConfirm(); // chỉ mở hộp xác nhận – nộp bài vẫn phải chọn "Nộp bài" trong hộp
    return true;
  };

  if (phase === 'intro') {
    return (
      <div className="card test-intro page-enter" data-color={kind.color}>
        <span className="emoji-tile emoji-tile--lg" aria-hidden="true">{kind.icon}</span>
        <h1>{kind.label}</h1>
        <p className="muted">{scope.title}</p>
        <ul className="test-intro__facts">
          <li><strong>{questions.length}</strong> câu hỏi</li>
          <li><strong>{kind.minutes}</strong> phút</li>
          <li>Thang điểm <strong>10</strong></li>
        </ul>
        <p className="small">Hết giờ, bài sẽ tự động được nộp. Em có thể chuyển qua lại giữa các câu trước khi nộp.</p>
        <SampleBadge text="Đề mẫu tự sinh" />
        <div className="row" style={{ justifyContent: 'center', marginTop: 16 }}>
          <Link to="/kiem-tra" className="btn btn--ghost">Quay lại</Link>
          <button type="button" className="btn btn--secondary btn--lg" onClick={start}>
            Bắt đầu làm bài ⏱️
          </button>
        </div>
      </div>
    );
  }

  const q = questions[index];
  const answeredCount = questions.filter((qq) => isAnswered(qq, responses[qq.id])).length;
  const lowTime = remaining <= 60;
  // Enter trong ô nhập đáp án, hoặc trên phương án đã chọn → "Câu sau" (câu cuối: mở hộp xác nhận)
  const onAnswerKeyDown = (e) => {
    if (!isPlainEnter(e) || !isAnswerSubmitTarget(e.target)) return;
    if (!isAnswered(q, responses[q.id])) return;
    e.preventDefault();
    enterAction.current();
    noteEnterAction();
  };

  return (
    <div className="session test-session page-enter">
      <div className="session__top">
        <div style={{ flex: 1 }}>
          <strong>{kind.label}</strong>
          <div className="small muted">Đã làm {answeredCount}/{questions.length} câu</div>
        </div>
        <div className={`timer ${lowTime ? 'is-low' : ''}`} role="timer" aria-label={`Thời gian còn lại ${formatDuration(remaining)}`}>
          ⏱️ {formatDuration(remaining)}
        </div>
        <button type="button" className="btn btn--accent" onClick={(e) => openConfirm(e.currentTarget)}>Nộp bài</button>
      </div>

      <div className="q-nav" role="navigation" aria-label="Chuyển câu hỏi">
        {questions.map((qq, i) => (
          <button
            key={qq.id}
            type="button"
            className={`q-nav__dot ${i === index ? 'is-current' : ''} ${isAnswered(qq, responses[qq.id]) ? 'is-done' : ''}`}
            onClick={() => { setIndex(i); setMatchActive(null); }}
            aria-label={`Câu ${i + 1}${isAnswered(qq, responses[qq.id]) ? ' – đã làm' : ''}`}
            aria-current={i === index ? 'step' : undefined}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <div className="card session__card" key={q.id} ref={cardRef} onKeyDown={onAnswerKeyDown}>
        <div className="small muted" style={{ marginBottom: 6 }}>Câu {index + 1}/{questions.length}</div>
        <QuestionView
          question={q}
          value={responses[q.id]}
          onChange={(v) => setResponses((r) => ({ ...r, [q.id]: v }))}
          locked={false}
          matchActive={matchActive}
          setMatchActive={setMatchActive}
        />
      </div>

      <div className="feedback">
        <button type="button" className="btn btn--ghost" onClick={() => { setIndex(index - 1); setMatchActive(null); }} disabled={index === 0}>← Câu trước</button>
        {index < questions.length - 1 ? (
          <button type="button" className="btn" onClick={() => { setIndex(index + 1); setMatchActive(null); }}>Câu sau →</button>
        ) : (
          <button type="button" className="btn btn--accent" ref={lastSubmitRef} onClick={(e) => openConfirm(e.currentTarget)}>Nộp bài 🏁</button>
        )}
      </div>

      {confirmOpen && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="confirm-title" onClick={closeConfirm}>
          <div className="modal__box card" ref={confirmBoxRef} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
            <h2 id="confirm-title">Nộp bài nhé?</h2>
            <p>
              Em đã làm <strong>{answeredCount}/{questions.length}</strong> câu.
              {answeredCount < questions.length && ' Vẫn còn câu chưa làm đấy!'}
            </p>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn--ghost" onClick={closeConfirm} data-autofocus>Làm tiếp</button>
              <button type="button" className="btn btn--accent" onClick={submit}>Nộp bài</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
