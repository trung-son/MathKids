import { useEffect, useMemo, useRef, useState } from 'react';
import { createRng } from '../logic/common.js';
import { CLOCK_ROUNDS, clockRound, clockAngles, snapMinute, snapHour, timeLabel } from '../logic/games.js';
import { starsFor } from '../../domain/games.js';
import { ChoiceGrid, Feedback, useLater } from '../kit.jsx';

/**
 * ĐỒNG HỒ KỲ DIỆU – đọc giờ (giờ đúng, 15 phút, 30 phút), tự quay kim (kéo bằng chuột/ngón tay hoặc dùng nút),
 * buổi trong ngày (15 giờ = 3 giờ chiều). Theo nội dung Bài 29 (Ngày – giờ, giờ – phút).
 */
export function ClockFace({ h, m, size = 220, interactive = false, onDrag, label }) {
  const ref = useRef(null);
  const { hour, minute } = clockAngles(h, m);
  const drag = useRef(null);
  const angleOf = (e) => {
    const r = ref.current.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
    return ((Math.atan2(y, x) * 180) / Math.PI + 90 + 360) % 360;
  };
  const down = (which) => (e) => { if (!interactive) return; e.preventDefault(); drag.current = which; e.currentTarget.setPointerCapture?.(e.pointerId); };
  const move = (e) => { if (drag.current) onDrag(drag.current, angleOf(e)); };
  const up = () => { drag.current = null; };
  return (
    <svg ref={ref} className={`clock ${interactive ? 'clock--interactive' : ''}`} width={size} height={size} viewBox="0 0 200 200" role="img" aria-label={label || `Đồng hồ chỉ ${timeLabel(h, m)}`}
      onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
      <circle cx="100" cy="100" r="94" className="clock__rim" />
      <circle cx="100" cy="100" r="86" className="clock__face" />
      {Array.from({ length: 60 }, (_, i) => {
        const a = (i * 6 * Math.PI) / 180, long = i % 5 === 0;
        return <line key={i} x1={100 + Math.sin(a) * (long ? 74 : 79)} y1={100 - Math.cos(a) * (long ? 74 : 79)} x2={100 + Math.sin(a) * 84} y2={100 - Math.cos(a) * 84} className={long ? 'clock__tick clock__tick--h' : 'clock__tick'} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1, a = (n * 30 * Math.PI) / 180;
        return <text key={n} x={100 + Math.sin(a) * 60} y={100 - Math.cos(a) * 60 + 7} className="clock__num" textAnchor="middle">{n}</text>;
      })}
      <g transform={`rotate(${hour} 100 100)`} className="clock__hand-wrap">
        <line x1="100" y1="108" x2="100" y2="54" className="clock__hand clock__hand--h" />
        {interactive && <circle cx="100" cy="58" r="16" className="clock__grip" onPointerDown={down('hour')} />}
      </g>
      <g transform={`rotate(${minute} 100 100)`} className="clock__hand-wrap">
        <line x1="100" y1="112" x2="100" y2="26" className="clock__hand clock__hand--m" />
        {interactive && <circle cx="100" cy="30" r="16" className="clock__grip clock__grip--m" onPointerDown={down('minute')} />}
      </g>
      <circle cx="100" cy="100" r="6" className="clock__pin" />
    </svg>
  );
}

function SetClock({ target, onCheck, disabled }) {
  const [h, setH] = useState(12);
  const [m, setM] = useState(0);
  const onDrag = (which, deg) => {
    if (disabled) return;
    if (which === 'minute') setM(snapMinute(deg));
    else setH(snapHour(deg - m * 0.5));
  };
  const addH = (d) => setH((x) => ((x - 1 + d + 12) % 12) + 1);
  const addM = (d) => setM((x) => (x + d + 60) % 60);
  return (
    <div className="setclock">
      <p className="game-question__text game-question__text--sm">Kéo kim cho đồng hồ chỉ <strong>{target.answer}</strong></p>
      <ClockFace h={h} m={m} size={240} interactive onDrag={onDrag} label={`Đồng hồ em đang chỉnh: ${timeLabel(h, m)}`} />
      <div className="setclock__ctrls">
        <div className="row"><span className="small"><strong>Kim ngắn</strong> (giờ)</span>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => addH(-1)} disabled={disabled} aria-label="Lùi kim giờ 1 giờ">−1 giờ</button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => addH(1)} disabled={disabled} aria-label="Tiến kim giờ 1 giờ">+1 giờ</button>
        </div>
        <div className="row"><span className="small"><strong>Kim dài</strong> (phút)</span>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => addM(-15)} disabled={disabled} aria-label="Lùi kim phút 15 phút">−15 phút</button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => addM(15)} disabled={disabled} aria-label="Tiến kim phút 15 phút">+15 phút</button>
        </div>
      </div>
      <p className="kq__now" aria-live="polite">Đồng hồ đang chỉ: <strong>{timeLabel(h, m)}</strong></p>
      <button type="button" className="btn btn--brand" onClick={() => onCheck(h, m)} disabled={disabled}>✓ Xong</button>
    </div>
  );
}

export default function ClockGame({ level, paused, sound, onFinish, onHud }) {
  const rng = useMemo(() => createRng(Date.now() + level.id * 13), [level.id]);
  const [round, setRound] = useState(0);
  const [q, setQ] = useState(() => clockRound(rng, level));
  const [picked, setPicked] = useState(null);
  const [fb, setFb] = useState(null);
  const [correct, setCorrect] = useState(0);
  const [reveal, setReveal] = useState(false);
  const later = useLater();

  useEffect(() => { onHud({ progress: `⏰ Câu ${Math.min(round + 1, CLOCK_ROUNDS)}/${CLOCK_ROUNDS}`, score: correct * 15 }); }, [round, correct, onHud]);

  const advance = (right) => {
    const c = correct + (right ? 1 : 0);
    later(() => {
      const n = round + 1;
      if (n >= CLOCK_ROUNDS) { onFinish({ stars: starsFor(c, CLOCK_ROUNDS), score: c * 15, correct: c, total: CLOCK_ROUNDS, completed: true }); return; }
      setRound(n); setQ(clockRound(rng, level)); setPicked(null); setFb(null); setReveal(false);
    }, right ? 900 : 2200);
  };
  const result = (right) => {
    sound(right ? 'correct' : 'wrong');
    setFb(right ? 'right' : 'wrong');
    if (right) setCorrect((x) => x + 1); else setReveal(true);
    advance(right);
  };
  const pick = (c) => { if (picked != null || paused) return; setPicked(c); result(c === q.answer); };
  const check = (h, m) => { if (fb || paused) return; result(h === q.h && m === q.m); };

  return (
    <div className="clockgame">
      {q.type === 'set' ? (
        <div key={round}>
          <SetClock target={q} onCheck={check} disabled={!!fb || paused} />
          {reveal && <div className="clockgame__reveal"><span className="small">Đồng hồ đúng:</span><ClockFace h={q.h} m={q.m} size={120} /></div>}
        </div>
      ) : (
        <div className="clockgame__read">
          <ClockFace h={q.h} m={q.m} size={240} />
          {q.type === 'day' && <div className="digital" aria-hidden="true">{String(q.h24).padStart(2, '0')}:{String(q.m).padStart(2, '0')}</div>}
          <p className="game-question__text game-question__text--sm">{q.type === 'day' ? q.prompt : 'Đồng hồ chỉ mấy giờ?'}</p>
          <ChoiceGrid choices={q.choices} picked={picked} answer={picked != null ? q.answer : null} onPick={pick} disabled={picked != null || paused} label="Chọn cách đọc giờ" columns={1} />
        </div>
      )}
      <Feedback state={fb} wrong={`Chưa đúng. Đáp án: ${q.answer}. 💪`} />
    </div>
  );
}
