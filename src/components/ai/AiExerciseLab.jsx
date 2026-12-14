import { useMemo, useRef, useState } from 'react';
import { useAiThread } from '../../context/AiContext.jsx';
import { AI_TOPICS, AI_LEVELS, AI_EXERCISE_TYPES, typesFor, generateAiExercises, getAiTopic, introCandidates, applyIntros } from '../../domain/ai/exercises.js';
import { aiErrorInfo } from '../../domain/ai/errors.js';
import { explainQuestion } from '../../services/explanations.js';
import QuizItem from '../lesson/QuizItem.jsx';
import AiGate from './AiGate.jsx';

const THREAD = 'tao-bai';
const COUNTS = [3, 5, 8, 10];

/**
 * TẠO BÀI TẬP: đề và đáp án do MathKids tạo + tự kiểm tra lại bằng code (không cần AI, khách cũng dùng được).
 * Tuỳ chọn (đã đăng nhập): nhờ AI viết một câu dẫn chuyện cho tối đa 3 đề có lời văn – hiện riêng, có nhãn AI;
 * lời đề, số liệu, đáp án không đổi. Bài tập ở đây KHÔNG ghi vào tiến độ, không tính điểm.
 */
export default function AiExerciseLab() {
  const ai = useAiThread(THREAD);
  const [topicId, setTopicId] = useState(AI_TOPICS[0].id);
  const [level, setLevel] = useState(AI_LEVELS[0].id);
  const [picked, setPicked] = useState(() => AI_EXERCISE_TYPES.map((t) => t.id));
  const [count, setCount] = useState(5);
  const [set, setSet] = useState(null); // { key, questions, introResult }
  const [results, setResults] = useState({});
  const [note, setNote] = useState(null);
  const listRef = useRef(null);

  const allowed = useMemo(() => typesFor(topicId, level), [topicId, level]);
  const chosen = picked.filter((t) => allowed.includes(t));
  const topic = getAiTopic(topicId);
  const candidates = set ? introCandidates(set.questions) : [];
  const done = Object.keys(results).length;
  const correct = Object.values(results).filter(Boolean).length;

  const create = () => {
    const key = Date.now();
    const questions = generateAiExercises({ topicId, level, types: chosen.length ? chosen : allowed, count, seed: key })
      .map((q) => ({ ...q, explain: q.explain || explainQuestion(q) || undefined }));
    setSet({ key, topicId, level, questions, introResult: null });
    setResults({});
    setNote(null);
    requestAnimationFrame(() => listRef.current?.focus({ preventScroll: false }));
  };

  const addIntros = async () => {
    if (!set || !candidates.length) return;
    const key = set.key;
    const r = ai.send(THREAD, {
      mode: 'exercise',
      context: { topic: getAiTopic(set.topicId).label, level: set.level, items: candidates },
      display: `Viết lời dẫn cho ${candidates.length} đề có lời văn`,
    });
    if (!r.ok) { setNote(aiErrorInfo(r.code, { retryAfter: r.retryAfter })); return; }
    setNote(null);
    const res = await r.promise;
    if (!res) return; // lỗi đã hiện trong khung bên dưới
    setSet((s) => {
      if (!s || s.key !== key) return s;
      const out = applyIntros(s.questions, res.data?.items);
      return { ...s, questions: out.questions, introResult: { applied: out.applied, skipped: Math.max(0, candidates.length - out.applied) } };
    });
  };

  const toggleType = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const lastReply = ai.messages.filter((m) => m.role === 'assistant').at(-1);

  return (
    <div className="stack">
      <section className="card ai-lab" aria-labelledby="ai-lab-title">
        <div className="section__head">
          <h2 id="ai-lab-title">🎲 Tạo bài tập luyện thêm</h2>
          <span className="badge badge--explore">🤖 Bài tập AI – tham khảo</span>
        </div>
        <div className="ai-lab__group">
          <span className="field-label" id="ai-lab-topic">Chủ đề</span>
          <div className="chips" role="group" aria-labelledby="ai-lab-topic">
            {AI_TOPICS.map((t) => (
              <button key={t.id} type="button" className="chip" aria-pressed={t.id === topicId} onClick={() => setTopicId(t.id)}>
                <span aria-hidden="true">{t.icon}</span> {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="ai-lab__row">
          <div className="ai-lab__group">
            <span className="field-label" id="ai-lab-level">Mức độ</span>
            <div className="chips" role="group" aria-labelledby="ai-lab-level">
              {AI_LEVELS.map((l) => (
                <button key={l.id} type="button" className="chip" aria-pressed={l.id === level} onClick={() => setLevel(l.id)}>{l.label}</button>
              ))}
            </div>
          </div>
          <fieldset className="ai-lab__group ai-lab__types">
            <legend className="field-label">Dạng bài</legend>
            {AI_EXERCISE_TYPES.map((t) => (
              <label key={t.id} className={`ai-check ${allowed.includes(t.id) ? '' : 'is-off'}`}>
                <input type="checkbox" checked={chosen.includes(t.id)} disabled={!allowed.includes(t.id)} onChange={() => toggleType(t.id)} />
                {t.label}
              </label>
            ))}
          </fieldset>
          <div className="field ai-lab__count">
            <label htmlFor="ai-lab-count">Số câu</label>
            <select id="ai-lab-count" className="select" value={count} onChange={(e) => setCount(Number(e.target.value))}>
              {COUNTS.map((n) => <option key={n} value={n}>{n} câu</option>)}
            </select>
          </div>
        </div>
        <div className="row">
          <button type="button" className="btn btn--explore" onClick={create}>🎲 {set ? 'Tạo bộ mới' : 'Tạo bài tập'}</button>
          <span className="small muted">{topic?.icon} {topic?.label} · {AI_LEVELS.find((l) => l.id === level)?.label}</span>
        </div>
        <p className="small muted ai-lab__rule">
          Đề và đáp án do MathKids tạo và tự kiểm tra lại. Bài ở đây chỉ để luyện thêm: không tính điểm, không ghi vào tiến độ.
        </p>
      </section>

      {set && (
        <section className="card ai-lab__set" aria-labelledby="ai-lab-set-title" ref={listRef} tabIndex={-1}>
          <div className="section__head">
            <h2 id="ai-lab-set-title">{set.questions.length ? `Bộ ${set.questions.length} câu` : 'Chưa tạo được câu nào'}</h2>
            {done > 0 && <span className="badge badge--done" aria-live="polite">Đúng {correct}/{done} câu đã làm</span>}
          </div>

          {candidates.length > 0 && (
            <div className="ai-lab__intro-box">
              {!ai.available ? (
                <AiGate reason={ai.reason} compact />
              ) : (
                <>
                  <div className="row">
                    <button type="button" className="btn btn--ghost btn--sm" onClick={addIntros} disabled={ai.busy}>
                      ✨ Nhờ AI viết lời dẫn cho {candidates.length} đề có lời văn
                    </button>
                    {ai.sending && <button type="button" className="btn btn--ghost btn--sm" onClick={ai.cancel}>⏹ Dừng</button>}
                  </div>
                  {ai.sending && <p className="small muted" role="status">Trợ lý đang viết…</p>}
                  {set.introResult && (
                    <p className="small" role="status">
                      {set.introResult.applied ? `Đã thêm ${set.introResult.applied} lời dẫn (chữ tím, có nhãn AI).` : 'AI chưa viết được lời dẫn phù hợp.'}
                      {set.introResult.skipped > 0 && ` ${set.introResult.skipped} đề chưa có lời dẫn đạt kiểm tra (không số, không gợi ý phép tính) – đề vẫn giữ nguyên.`}
                    </p>
                  )}
                  {!ai.sending && lastReply?.status === 'error' && <p className={`small ai-note--${lastReply.error?.tone}`} role="alert">{lastReply.error?.text}</p>}
                  {note && <p className={`small ai-note--${note.tone}`} role="alert">{note.text}</p>}
                </>
              )}
            </div>
          )}

          <ol className="ai-lab__list">
            {set.questions.map((q, i) => (
              <li key={`${set.key}-${q.id}`}>
                {q.aiIntro && (
                  <p className="ai-intro"><span className="badge badge--explore">🤖 Lời dẫn AI</span> {q.aiIntro}</p>
                )}
                <QuizItem
                  question={q}
                  label={`Câu ${i + 1}`}
                  onResult={(ok) => setResults((r) => (q.id in r ? r : { ...r, [q.id]: ok }))}
                  ai={{ source: 'practice' }}
                />
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
