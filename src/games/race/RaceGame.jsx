import { useEffect, useMemo, useRef, useState } from 'react';
import { createRng } from '../logic/common.js';
import { RACE_STEPS, raceQuestion, raceResult } from '../logic/games.js';
import { ChoiceGrid, Feedback, useLater, useRaf } from '../kit.jsx';

/**
 * ĐƯỜNG ĐUA TÍNH NHẨM – xe của em tiến một chặng mỗi câu đúng; bạn Rùa đi đều theo thời gian (dừng khi tạm dừng).
 * Sai: xe khựng lại 1 giây. Ai về đích (10 chặng) trước thì thắng.
 */
export default function RaceGame({ level, paused, sound, onFinish, onHud }) {
  const rng = useMemo(() => createRng(Date.now() + level.id), [level.id]);
  const [q, setQ] = useState(() => raceQuestion(rng, level));
  const [steps, setSteps] = useState(0);
  const [turtle, setTurtle] = useState(0);
  const [stall, setStall] = useState(0);
  const [picked, setPicked] = useState(null);
  const [fb, setFb] = useState(null);
  const [tally, setTally] = useState({ correct: 0, answered: 0 });
  const done = useRef(false);
  const later = useLater();

  useRaf((dt) => {
    if (done.current) return;
    setTurtle((t) => Math.min(RACE_STEPS, t + dt / (level.secondsPerStep * 1000)));
    setStall((s) => (s > 0 ? Math.max(0, s - dt) : 0));
  }, !paused);

  useEffect(() => { onHud({ progress: `🏁 Chặng ${steps}/${RACE_STEPS}`, score: tally.correct * 10 }); }, [steps, tally.correct, onHud]);

  useEffect(() => {
    if (done.current) return;
    if (steps >= RACE_STEPS || turtle >= RACE_STEPS) {
      done.current = true;
      const won = steps >= RACE_STEPS;
      const r = raceResult({ won, correct: tally.correct, answered: tally.answered, steps });
      later(() => onFinish({ ...r, correct: tally.correct, total: tally.answered, message: won ? 'Em về đích trước bạn Rùa! 🏆' : 'Bạn Rùa về đích trước mất rồi. Thử lại nhé!' }), 700);
    }
  }, [steps, turtle, tally, onFinish, later]);

  const pick = (c) => {
    if (done.current || paused || picked != null || stall > 0) return;
    const right = c === q.answer;
    setPicked(c);
    setFb(right ? 'right' : 'wrong');
    setTally((t) => ({ correct: t.correct + (right ? 1 : 0), answered: t.answered + 1 }));
    if (right) { sound('correct'); setSteps((s) => Math.min(RACE_STEPS, s + 1)); } else { sound('wrong'); setStall(1000); }
    later(() => { setQ(raceQuestion(rng, level)); setPicked(null); setFb(null); }, right ? 420 : 1000);
  };

  const pct = (v) => `${4 + (v / RACE_STEPS) * 82}%`;
  return (
    <div className="race">
      <div className="race__track" aria-label={`Xe của em ở chặng ${steps}, bạn Rùa ở chặng ${Math.floor(turtle)} trên ${RACE_STEPS}`} role="img">
        <div className="race__lane">
          <span className={`race__car ${stall > 0 ? 'is-stall' : ''}`} style={{ left: pct(steps) }} aria-hidden="true">🏎️</span>
        </div>
        <div className="race__lane race__lane--turtle">
          <span className="race__turtle" style={{ left: pct(turtle) }} aria-hidden="true">🐢</span>
        </div>
        <span className="race__finish" aria-hidden="true">🏁</span>
        {Array.from({ length: RACE_STEPS - 1 }, (_, i) => <span key={i} className="race__mark" style={{ left: pct(i + 1) }} aria-hidden="true" />)}
      </div>
      <div className="game-question" aria-live="polite">
        <span className="game-question__label">Tính nhẩm</span>
        <span className="game-question__text">{q.text}</span>
      </div>
      <ChoiceGrid choices={q.choices} picked={picked} answer={picked != null ? q.answer : null} onPick={pick} disabled={picked != null || stall > 0 || paused} label="Chọn kết quả đúng" columns={3} />
      <Feedback state={fb} wrong="Chưa đúng – xe khựng lại một chút! 💪" />
    </div>
  );
}
