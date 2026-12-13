import { useEffect, useMemo, useRef, useState } from 'react';
import { createRng } from '../logic/common.js';
import { BUBBLE_ROUNDS, bubbleRound } from '../logic/games.js';
import { starsFor } from '../../domain/games.js';
import { Feedback, useLater, useRaf } from '../kit.jsx';

/**
 * BẮN BÓNG PHÉP TÍNH – các quả bóng mang số bay lên chậm rãi (bay hết thì quay lại từ dưới – không có áp lực thời gian).
 * Bấm vào quả bóng có kết quả đúng: khẩu pháo bắn, bóng nổ. Trúng ngay lần đầu: 10 điểm; lần sau: 5 điểm.
 */
const COLORS = ['#ff8a1f', '#4f80ff', '#52c99a', '#8b6cf6', '#f06ba8'];

export default function BubblesGame({ level, paused, sound, onFinish, onHud }) {
  const rng = useMemo(() => createRng(Date.now() + level.id * 3), [level.id]);
  const makeBubbles = (q) => q.values.map((v, i) => ({ v, x: 8 + i * 19 + (rng() * 6 - 3), y: 70 + rng() * 40, speed: (0.9 + rng() * 0.5) * level.speed, wob: rng() * Math.PI * 2, color: COLORS[i % COLORS.length] }));
  const [round, setRound] = useState(0);
  const [q, setQ] = useState(() => bubbleRound(rng, level));
  const [bubbles, setBubbles] = useState(() => makeBubbles(q));
  const [popped, setPopped] = useState(null);
  const [wrongV, setWrongV] = useState(null);
  const [shot, setShot] = useState(null);
  const [misses, setMisses] = useState(0);
  const [score, setScore] = useState(0);
  const [first, setFirst] = useState(0);
  const [fb, setFb] = useState(null);
  const lock = useRef(false);
  const later = useLater();

  useRaf((dt) => {
    setBubbles((bs) => bs.map((b) => {
      let y = b.y - (dt / 1000) * 9 * b.speed;
      if (y < -14) y = 104;
      return { ...b, y, wob: b.wob + dt / 600 };
    }));
  }, !paused && popped == null);

  useEffect(() => { onHud({ progress: `🎯 Lượt ${Math.min(round + 1, BUBBLE_ROUNDS)}/${BUBBLE_ROUNDS}`, score }); }, [round, score, onHud]);

  const shoot = (b) => {
    if (lock.current || paused) return;
    if (b.v === q.answer) {
      lock.current = true;
      const firstTry = misses === 0;
      const s = score + (firstTry ? 10 : 5), f = first + (firstTry ? 1 : 0);
      setShot({ x: b.x + 6, y: b.y });
      setPopped(b.v); setFb('right'); setScore(s); setFirst(f); sound('pop'); later(() => sound('correct'), 120);
      later(() => {
        const n = round + 1;
        if (n >= BUBBLE_ROUNDS) { onFinish({ stars: starsFor(f, BUBBLE_ROUNDS), score: s, correct: f, total: BUBBLE_ROUNDS, completed: true }); return; }
        const nq = bubbleRound(rng, level);
        setRound(n); setQ(nq); setBubbles(makeBubbles(nq)); setPopped(null); setShot(null); setMisses(0); setFb(null); setWrongV(null);
        lock.current = false;
      }, 900);
    } else {
      setMisses((m) => m + 1); setWrongV(b.v); setFb('wrong'); sound('wrong');
      later(() => { setWrongV(null); setFb(null); }, 700);
    }
  };

  return (
    <div className="bubbles">
      <div className="bubbles__sky">
        {bubbles.map((b) => (
          <button
            key={b.v}
            type="button"
            className={`bubble ${popped === b.v ? 'is-popped' : ''} ${wrongV === b.v ? 'feedback-shake' : ''}`}
            style={{ left: `${b.x}%`, top: `${b.y}%`, '--c': b.color, transform: `translateX(${Math.sin(b.wob) * 6}px)` }}
            onClick={() => shoot(b)}
            disabled={paused || popped != null}
            aria-label={`Bóng số ${b.v}`}
          >
            {b.v}
          </button>
        ))}
        {shot && <span className="bubbles__shot" style={{ left: `${shot.x}%`, top: `${Math.max(0, shot.y)}%` }} aria-hidden="true">💥</span>}
      </div>
      <div className="bubbles__cannon">
        <span className="bubbles__gun" aria-hidden="true">🛸</span>
        <span className="game-question__text" aria-live="polite">{q.text}</span>
      </div>
      <Feedback state={fb} right="Trúng rồi! 🎯" wrong="Trượt rồi, ngắm lại nhé!" />
    </div>
  );
}
