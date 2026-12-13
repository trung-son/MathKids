import { useEffect, useMemo, useState } from 'react';
import { createRng, formatNumber as fmt } from '../logic/common.js';
import { KINGDOM_PUZZLES, kingdomPuzzle, checkKingdom, starsByMistakes } from '../logic/games.js';
import { Feedback, useLater } from '../kit.jsx';

/**
 * GIẢI CỨU VƯƠNG QUỐC SỐ – mỗi vùng đất (màn) có 5 câu đố cùng một cách chơi:
 *   build2 / build3: bấm thêm/bớt thẻ trăm, chục, đơn vị để tạo đúng số
 *   order: bấm các số từ bé đến lớn để bắc cầu
 *   jump: giúp ếch nhảy ±10, ±1 trên tia số tới đúng số
 *   balance: chọn quả cân để cân thăng bằng
 * Sai thì làm lại (không mất lượt); số lần sai quyết định số sao.
 */
function Blocks({ hundreds = 0, tens = 0, ones = 0 }) {
  return (
    <div className="blocks" aria-hidden="true">
      {Array.from({ length: hundreds }, (_, i) => <span key={`h${i}`} className="blocks__h" />)}
      {Array.from({ length: tens }, (_, i) => <span key={`t${i}`} className="blocks__t" />)}
      {Array.from({ length: ones }, (_, i) => <span key={`o${i}`} className="blocks__o" />)}
    </div>
  );
}

function Builder({ puzzle, onCheck, disabled }) {
  const three = puzzle.type === 'build3';
  const [v, setV] = useState({ hundreds: 0, tens: 0, ones: 0 });
  const value = v.hundreds * 100 + v.tens * 10 + v.ones;
  const step = (k, d) => setV((s) => ({ ...s, [k]: Math.max(0, Math.min(9, s[k] + d)) }));
  const rows = [...(three ? [['hundreds', 'trăm', '🟧']] : []), ['tens', 'chục', '🟦'], ['ones', 'đơn vị', '🟩']];
  return (
    <div className="kq">
      <p className="kq__ask">Cổng thành mở khi em xếp đúng số <strong className="kq__target">{fmt(puzzle.target)}</strong></p>
      <Blocks {...v} />
      <div className="kq__counters">
        {rows.map(([k, label, icon]) => (
          <div key={k} className="kq__counter">
            <span className="kq__counter-label"><span aria-hidden="true">{icon}</span> {v[k]} {label}</span>
            <div className="row">
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => step(k, -1)} disabled={disabled || v[k] === 0} aria-label={`Bớt 1 ${label}`}>−</button>
              <button type="button" className="btn btn--sm" onClick={() => step(k, 1)} disabled={disabled || v[k] === 9} aria-label={`Thêm 1 ${label}`}>+</button>
            </div>
          </div>
        ))}
      </div>
      <p className="kq__now">Em đang có số: <strong>{fmt(value)}</strong></p>
      <button type="button" className="btn btn--brand" onClick={() => onCheck(v)} disabled={disabled || value === 0}>🔑 Mở cổng</button>
    </div>
  );
}

function Bridge({ puzzle, onCheck, disabled, onMistake, sound }) {
  const [picked, setPicked] = useState([]);
  const [shake, setShake] = useState(null);
  const rest = puzzle.numbers.filter((n) => !picked.includes(n));
  const tap = (n) => {
    if (disabled) return;
    const expect = puzzle.answer[picked.length];
    if (n === expect) {
      sound('step');
      const next = [...picked, n];
      setPicked(next);
      if (next.length === puzzle.answer.length) onCheck({ picked: next });
    } else { setShake(n); onMistake(); setTimeout(() => setShake(null), 400); }
  };
  return (
    <div className="kq">
      <p className="kq__ask">Bấm các viên đá theo thứ tự <strong>từ bé đến lớn</strong> để bắc cầu qua sông</p>
      <div className="bridge" aria-label={`Cầu đã có: ${picked.map(fmt).join(', ') || 'chưa có viên nào'}`}>
        {puzzle.answer.map((_, i) => <span key={i} className={`bridge__plank ${picked[i] != null ? 'is-on' : ''}`}>{picked[i] != null ? fmt(picked[i]) : ''}</span>)}
      </div>
      <div className="row stones" style={{ justifyContent: 'center' }}>
        {rest.map((n) => (
          <button key={n} type="button" className={`stone ${shake === n ? 'feedback-shake' : ''}`} onClick={() => tap(n)} disabled={disabled}>{fmt(n)}</button>
        ))}
      </div>
    </div>
  );
}

function FrogJump({ puzzle, onCheck, disabled }) {
  const [pos, setPos] = useState(puzzle.start);
  const [jumps, setJumps] = useState(0);
  const jump = (d) => { const n = pos + d; if (n < 0 || n > 100) return; setPos(n); setJumps((j) => j + 1); };
  const lo = Math.max(0, Math.min(puzzle.start, puzzle.target) - 5), hi = Math.min(100, Math.max(puzzle.start, puzzle.target) + 5);
  const x = (n) => `${((n - lo) / Math.max(1, hi - lo)) * 92 + 4}%`;
  const ticks = [];
  for (let n = Math.ceil(lo / 5) * 5; n <= hi; n += 5) ticks.push(n);
  return (
    <div className="kq">
      <p className="kq__ask">Ếch đang ở số <strong>{puzzle.start}</strong>. Giúp ếch nhảy tới lá sen số <strong className="kq__target">{puzzle.target}</strong></p>
      <div className="numline" role="img" aria-label={`Tia số từ ${lo} đến ${hi}. Ếch đang ở số ${pos}, lá sen ở số ${puzzle.target}.`}>
        <span className="numline__axis" />
        {ticks.map((n) => <span key={n} className="numline__tick" style={{ left: x(n) }}><i>{n}</i></span>)}
        <span className="numline__pad" style={{ left: x(puzzle.target) }} aria-hidden="true">🪷</span>
        <span className="numline__frog" style={{ left: x(pos) }} aria-hidden="true">🐸</span>
      </div>
      <p className="kq__now">Ếch đang ở số <strong>{pos}</strong> · đã nhảy {jumps} lần</p>
      <div className="row" style={{ justifyContent: 'center' }}>
        {[-10, -1, 1, 10].map((d) => (
          <button key={d} type="button" className="btn btn--ghost" onClick={() => jump(d)} disabled={disabled || pos + d < 0 || pos + d > 100}>{d > 0 ? `+${d}` : `−${-d}`}</button>
        ))}
        <button type="button" className="btn btn--brand" onClick={() => onCheck({ pos })} disabled={disabled}>🪷 Dừng ở đây</button>
      </div>
    </div>
  );
}

function Balance({ puzzle, onCheck, disabled, picked }) {
  const left = puzzle.left[0] + puzzle.left[1];
  const right = puzzle.right[0] + (picked ?? 0);
  const tilt = picked == null ? 8 : Math.max(-14, Math.min(14, (right - left) * 0.6));
  return (
    <div className="kq">
      <p className="kq__ask">Chọn quả cân để cân <strong>thăng bằng</strong>: {puzzle.left[0]} + {puzzle.left[1]} = {puzzle.right[0]} + ?</p>
      <div className="scale" role="img" aria-label={picked == null ? 'Cân đang lệch' : right === left ? 'Cân thăng bằng' : 'Cân còn lệch'}>
        <div className="scale__beam" style={{ transform: `rotate(${tilt}deg)` }}>
          <div className="scale__pan scale__pan--l"><span className="weight">{puzzle.left[0]}</span><span className="weight">{puzzle.left[1]}</span></div>
          <div className="scale__pan scale__pan--r"><span className="weight">{puzzle.right[0]}</span><span className="weight weight--q">{picked ?? '?'}</span></div>
        </div>
        <div className="scale__stand" />
      </div>
      <div className="row" style={{ justifyContent: 'center' }}>
        {puzzle.choices.map((c) => (
          <button key={c} type="button" className="weight-btn" onClick={() => onCheck({ value: c })} disabled={disabled}>{c}</button>
        ))}
      </div>
    </div>
  );
}

export default function KingdomGame({ level, paused, sound, onFinish, onHud }) {
  const rng = useMemo(() => createRng(Date.now() + level.id * 31), [level.id]);
  const [index, setIndex] = useState(0);
  const [puzzle, setPuzzle] = useState(() => kingdomPuzzle(rng, level.type));
  const [mistakes, setMistakes] = useState(0);
  const [fb, setFb] = useState(null);
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState(null);
  const later = useLater();
  const score = Math.max(0, index * 20 - mistakes * 5);

  useEffect(() => { onHud({ progress: `🗝️ Câu đố ${Math.min(index + 1, KINGDOM_PUZZLES)}/${KINGDOM_PUZZLES}`, score, extra: mistakes ? `✗ ${mistakes}` : null }); }, [index, score, mistakes, onHud]);

  const mistake = () => { setMistakes((m) => m + 1); sound('wrong'); setFb('wrong'); later(() => setFb(null), 900); };
  const onCheck = (state) => {
    if (busy || paused) return;
    if (level.type === 'balance') setPicked(state.value);
    if (checkKingdom(puzzle, state)) {
      sound('correct');
      setFb('right');
      setBusy(true);
      later(() => {
        const next = index + 1;
        setFb(null); setBusy(false); setPicked(null);
        if (next >= KINGDOM_PUZZLES) {
          const total = KINGDOM_PUZZLES;
          onFinish({ stars: starsByMistakes(mistakes), score: Math.max(0, total * 20 - mistakes * 5), correct: total, total: total + mistakes, completed: true, message: `Em đã giải cứu ${level.name}! 👑` });
        } else { setIndex(next); setPuzzle(kingdomPuzzle(rng, level.type)); }
      }, 900);
    } else {
      mistake();
      if (level.type === 'balance') later(() => setPicked(null), 900);
    }
  };

  const common = { puzzle, disabled: busy || paused, sound };
  return (
    <div className="kingdom">
      <ol className="kingdom__path" aria-label="Tiến trình câu đố">
        {Array.from({ length: KINGDOM_PUZZLES }, (_, i) => (
          <li key={i} className={i < index ? 'is-done' : i === index ? 'is-now' : ''} aria-label={`Câu đố ${i + 1}${i < index ? ': đã giải' : i === index ? ': đang giải' : ''}`}>{i < index ? '⭐' : i + 1}</li>
        ))}
        <li className="kingdom__castle" aria-hidden="true">{level.icon}</li>
      </ol>
      <div key={`${index}`} className="kingdom__card route-enter">
        {(level.type === 'build2' || level.type === 'build3') && <Builder {...common} onCheck={onCheck} />}
        {level.type === 'order' && <Bridge {...common} onCheck={onCheck} onMistake={mistake} />}
        {level.type === 'jump' && <FrogJump {...common} onCheck={onCheck} />}
        {level.type === 'balance' && <Balance {...common} onCheck={onCheck} picked={picked} />}
      </div>
      <Feedback state={fb} right="Đúng rồi! Cổng đã mở! 🎉" wrong="Chưa đúng, em thử lại nhé! 💪">
        {fb === 'right' && level.type === 'jump' && puzzle.best ? ` (Ít nhất cần ${puzzle.best} lần nhảy.)` : ''}
      </Feedback>
    </div>
  );
}
