import { useEffect, useMemo, useState } from 'react';
import { createRng, formatNumber as fmt } from '../logic/common.js';
import { DETECTIVE_ROUNDS, sequenceRound, riddleRound, riddlePoints } from '../logic/games.js';
import { starsFor } from '../../domain/games.js';
import { NumberPad, Feedback, useLater } from '../kit.jsx';

/**
 * THÁM TỬ TÌM SỐ – Màn 1, 2: tìm quy luật dãy số, điền số còn thiếu (có gợi ý 💡).
 * Màn 3: số bí ẩn – mở dần manh mối bằng kính lúp; đoán đúng khi dùng ít manh mối được nhiều điểm.
 * Mỗi câu được thử 2 lần; sai cả 2 lần thì thám tử nhỏ xem đáp án rồi sang vụ tiếp theo.
 */
const ROUNDS_RIDDLE = 4;

export default function DetectiveGame({ level, paused, sound, onFinish, onHud }) {
  const rng = useMemo(() => createRng(Date.now() + level.id * 23), [level.id]);
  const riddle = level.type === 'riddle';
  const total = riddle ? ROUNDS_RIDDLE : DETECTIVE_ROUNDS;
  const make = () => (riddle ? riddleRound(rng) : sequenceRound(rng, level));
  const [round, setRound] = useState(0);
  const [q, setQ] = useState(make);
  const [val, setVal] = useState('');
  const [tries, setTries] = useState(0);
  const [hint, setHint] = useState(false);
  const [shown, setShown] = useState(1);
  const [fb, setFb] = useState(null);
  const [score, setScore] = useState(0);
  const [firstTry, setFirstTry] = useState(0);
  const [reveal, setReveal] = useState(false);
  const later = useLater();

  useEffect(() => { onHud({ progress: `🕵️ Vụ ${Math.min(round + 1, total)}/${total}`, score }); }, [round, score, total, onHud]);

  const next = (gained, wasFirst) => {
    const s = score + gained, f = firstTry + (wasFirst ? 1 : 0);
    setScore(s); setFirstTry(f);
    later(() => {
      const n = round + 1;
      if (n >= total) { onFinish({ stars: starsFor(f, total), score: s, correct: f, total, completed: true }); return; }
      setRound(n); setQ(make()); setVal(''); setTries(0); setHint(false); setShown(1); setFb(null); setReveal(false);
    }, gained ? 900 : 2000);
  };
  const submit = (v) => {
    if (fb === 'right' || reveal || paused) return;
    const n = Number(v);
    if (n === q.answer) {
      sound('correct'); setFb('right');
      const pts = riddle ? riddlePoints(shown) : hint ? 5 : 10;
      next(tries === 0 ? pts : Math.max(2, Math.round(pts / 2)), tries === 0 && !hint && (!riddle || shown <= 2));
    } else {
      sound('wrong'); setFb('wrong'); setVal('');
      const t = tries + 1;
      setTries(t);
      if (t >= 2 && (!riddle || shown >= q.clues.length)) { setReveal(true); next(0, false); } else later(() => setFb(null), 1000);
    }
  };

  return (
    <div className="detective">
      {!riddle ? (
        <>
          <p className="game-question__text game-question__text--sm">Tìm quy luật rồi điền số vào ô <strong>?</strong></p>
          <div className="seq" role="list" aria-label="Dãy số">
            {q.terms.map((t, i) => (
              <span key={i} role="listitem" className={`seq__card ${i === q.hole ? 'seq__card--hole' : ''}`}>
                {i === q.hole ? (reveal || fb === 'right' ? fmt(q.answer) : <><span aria-hidden="true">🔍</span><span className="sr-only">số còn thiếu</span></>) : fmt(t)}
              </span>
            ))}
          </div>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setHint(true)} disabled={hint || paused}>💡 Gợi ý</button>
            {hint && <span className="hint" role="status">{q.step > 0 ? `Mỗi số hơn số đứng trước ${q.step} đơn vị.` : `Mỗi số kém số đứng trước ${-q.step} đơn vị.`}</span>}
          </div>
        </>
      ) : (
        <>
          <p className="game-question__text game-question__text--sm">Đọc manh mối và tìm <strong>số bí ẩn</strong>!</p>
          <ol className="clues">
            {q.clues.slice(0, shown).map((c, i) => <li key={i} className="clue route-enter"><span aria-hidden="true">📜</span> {c}</li>)}
          </ol>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShown((s) => Math.min(q.clues.length, s + 1))} disabled={shown >= q.clues.length || paused || fb === 'right'}>
              🔍 Mở manh mối ({shown}/{q.clues.length})
            </button>
            <span className="small muted">Đoán đúng bây giờ: +{riddlePoints(shown)} điểm</span>
          </div>
          {reveal && <p className="hint" role="status">Số bí ẩn là <strong>{q.answer}</strong>.</p>}
        </>
      )}
      <NumberPad value={val} onChange={setVal} onSubmit={submit} disabled={paused || fb === 'right' || reveal} maxLength={4} label="Bàn phím số" />
      <Feedback state={fb} wrong={reveal ? `Đáp án là ${fmt(q.answer)}. Vụ sau em làm được! 💪` : 'Chưa đúng, thám tử thử lại nhé! 🔎'} />
    </div>
  );
}
