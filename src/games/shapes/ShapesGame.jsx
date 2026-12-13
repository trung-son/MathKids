import { useEffect, useMemo, useState } from 'react';
import { createRng, shuffle } from '../logic/common.js';
import { SHAPE_ROUNDS, SHAPE_KINDS, shapeSortRound, solidRound, TILE_PUZZLES, PIECES, rotateCells, placeCells, coverOf, isSolved, cellKey, starsByMistakes } from '../logic/games.js';
import { starsFor } from '../../domain/games.js';
import { Feedback, useLater } from '../kit.jsx';

/**
 * GHÉP HÌNH THÔNG MINH – Màn 1: phân loại hình (tam giác, tứ giác, tròn). Màn 2: khối trụ hay khối cầu (Bài 46).
 * Màn 3: xếp các mảnh vừa khít hình mẫu trên lưới (chọn mảnh → xoay → bấm ô; bấm mảnh đã đặt để nhấc ra).
 */
const KIND_ICON = { 'tam-giac': '🔺', 'tu-giac': '🟪', tron: '⚪' };
const PIECE_COLORS = ['#ff9f43', '#4f80ff', '#52c99a', '#8b6cf6', '#f06ba8'];

function ShapeSvg({ r }) {
  return (
    <svg viewBox="0 0 100 100" className="shape-svg" role="img" aria-label="Hình cần phân loại">
      <g transform={`rotate(${r.rotate} 50 50)`}>
        {r.points === 'circle' ? <circle cx="50" cy="50" r="40" fill={r.color} stroke="#26334d" strokeWidth="3" /> : <polygon points={r.points} fill={r.color} stroke="#26334d" strokeWidth="3" strokeLinejoin="round" />}
      </g>
    </svg>
  );
}
function SolidIcon({ kind }) {
  return kind === 'cau' ? (
    <svg viewBox="0 0 60 60" width="44" height="44" aria-hidden="true"><defs><radialGradient id="sph" cx="35%" cy="30%"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#4f80ff" /></radialGradient></defs><circle cx="30" cy="30" r="24" fill="url(#sph)" stroke="#26334d" strokeWidth="2" /></svg>
  ) : (
    <svg viewBox="0 0 60 60" width="44" height="44" aria-hidden="true"><path d="M12 14 v32 a18 6 0 0 0 36 0 v-32" fill="#ffb547" stroke="#26334d" strokeWidth="2" /><ellipse cx="30" cy="14" rx="18" ry="6" fill="#ffd28a" stroke="#26334d" strokeWidth="2" /></svg>
  );
}

function Classify({ level, rng, sound, paused, onDone }) {
  const make = () => (level.type === 'sort' ? shapeSortRound(rng) : solidRound(rng));
  const [round, setRound] = useState(0);
  const [r, setR] = useState(make);
  const [picked, setPicked] = useState(null);
  const [fb, setFb] = useState(null);
  const [correct, setCorrect] = useState(0);
  const later = useLater();
  const bins = level.type === 'sort' ? SHAPE_KINDS.map((k) => ({ id: k.id, label: k.label, icon: KIND_ICON[k.id] })) : [{ id: 'tru', label: 'Khối trụ' }, { id: 'cau', label: 'Khối cầu' }];
  const drop = (id) => {
    if (picked || paused) return;
    const right = id === r.kind;
    setPicked(id); setFb(right ? 'right' : 'wrong'); sound(right ? 'correct' : 'wrong');
    const c = correct + (right ? 1 : 0);
    if (right) setCorrect(c);
    later(() => {
      const n = round + 1;
      if (n >= SHAPE_ROUNDS) { onDone({ stars: starsFor(c, SHAPE_ROUNDS), score: c * 10, correct: c, total: SHAPE_ROUNDS }); return; }
      setRound(n); setR(make()); setPicked(null); setFb(null);
    }, right ? 750 : 1600);
  };
  const rightLabel = bins.find((b) => b.id === r.kind)?.label;
  return (
    <div className="classify">
      <p className="game-question__text game-question__text--sm">{level.type === 'sort' ? 'Hình này là hình gì? Đưa vào đúng giỏ nhé!' : <>{r.name} có dạng khối gì?</>}</p>
      <div key={round} className={`classify__item ${picked ? (fb === 'right' ? 'is-drop' : 'feedback-shake') : 'route-enter'}`}>
        {level.type === 'sort' ? <ShapeSvg r={r} /> : <span className="classify__emoji" role="img" aria-label={r.name}>{r.icon}</span>}
      </div>
      <div className="bins" role="group" aria-label="Các giỏ">
        {bins.map((b) => (
          <button key={b.id} type="button" className={`bin ${picked && b.id === r.kind ? 'is-answer' : ''} ${picked === b.id && b.id !== r.kind ? 'is-wrong' : ''}`} onClick={() => drop(b.id)} disabled={!!picked || paused}>
            {b.icon ? <span className="bin__icon" aria-hidden="true">{b.icon}</span> : <SolidIcon kind={b.id} />}
            <span>{b.label}</span>
          </button>
        ))}
      </div>
      <p className="small muted">Câu {Math.min(round + 1, SHAPE_ROUNDS)}/{SHAPE_ROUNDS} · đúng {correct}</p>
      <Feedback state={fb} wrong={`Chưa đúng – đây là ${rightLabel?.toLowerCase()}.`} />
    </div>
  );
}

function PieceMini({ cells, color }) {
  const h = Math.max(...cells.map((c) => c[0])) + 1, w = Math.max(...cells.map((c) => c[1])) + 1;
  return (
    <span className="piece-mini" style={{ gridTemplateColumns: `repeat(${w}, 16px)`, gridTemplateRows: `repeat(${h}, 16px)` }} aria-hidden="true">
      {cells.map(([r, c]) => <i key={`${r},${c}`} style={{ gridRow: r + 1, gridColumn: c + 1, background: color }} />)}
    </span>
  );
}

function TilePuzzle({ rng, sound, paused, onDone }) {
  const puzzles = useMemo(() => shuffle(rng, TILE_PUZZLES).slice(0, 3), [rng]);
  const [pi, setPi] = useState(0);
  const pz = puzzles[pi];
  const [placed, setPlaced] = useState([]); // { idx, piece, rot, at }
  const [sel, setSel] = useState(0);
  const [rot, setRot] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [fb, setFb] = useState(null);
  const later = useLater();
  const usedIdx = new Set(placed.map((p) => p.idx));
  const owner = new Map();
  placed.forEach((p, k) => placeCells(rotateCells(PIECES[p.piece], p.rot), p.at).forEach((cell) => owner.set(cellKey(cell), k)));
  const target = new Set(pz.target.map(cellKey));

  const place = (r, c) => {
    if (paused || fb === 'right') return;
    const k = owner.get(cellKey([r, c]));
    if (k != null) { setPlaced((list) => list.filter((_, i) => i !== k)); return; } // nhấc mảnh ra
    if (sel == null || usedIdx.has(sel)) return;
    const next = [...placed, { idx: sel, piece: pz.pieces[sel], rot, at: [r, c] }];
    if (!coverOf(pz, next)) { setMistakes((m) => m + 1); sound('wrong'); setFb('wrong'); later(() => setFb(null), 900); return; }
    sound('pop');
    setPlaced(next);
    const free = pz.pieces.map((_, i) => i).filter((i) => !next.some((p) => p.idx === i));
    setSel(free[0] ?? null); setRot(0);
    if (isSolved(pz, next)) {
      sound('win'); setFb('right');
      later(() => {
        if (pi + 1 >= puzzles.length) { onDone({ stars: starsByMistakes(Math.max(0, mistakes - 1)), score: Math.max(0, puzzles.length * 30 - mistakes * 2), correct: puzzles.length, total: puzzles.length, mistakes }); return; }
        setPi(pi + 1); setPlaced([]); setSel(0); setRot(0); setFb(null);
      }, 1100);
    }
  };

  return (
    <div className="tiles">
      <p className="game-question__text game-question__text--sm">Câu đố {pi + 1}/{puzzles.length}: <strong>{pz.name}</strong> – xếp các mảnh vừa khít hình mẫu</p>
      <div className="tiles__board" style={{ gridTemplateColumns: `repeat(${pz.width}, var(--cell))` }} role="grid" aria-label="Lưới ghép hình">
        {Array.from({ length: pz.height }, (_, r) => Array.from({ length: pz.width }, (_, c) => {
          const key = cellKey([r, c]);
          const k = owner.get(key);
          const isT = target.has(key);
          return (
            <button
              key={key}
              type="button"
              role="gridcell"
              className={`tile ${isT ? 'tile--target' : 'tile--void'} ${k != null ? 'tile--filled' : ''}`}
              style={k != null ? { background: PIECE_COLORS[placed[k].idx % PIECE_COLORS.length] } : undefined}
              onClick={() => isT && place(r, c)}
              disabled={!isT || paused}
              aria-label={isT ? (k != null ? `Ô hàng ${r + 1} cột ${c + 1}: đã có mảnh – bấm để nhấc ra` : `Ô trống hàng ${r + 1} cột ${c + 1}`) : 'Ngoài hình'}
            />
          );
        }))}
      </div>
      <div className="tiles__tray" role="group" aria-label="Các mảnh ghép">
        {pz.pieces.map((p, i) => (
          <button key={i} type="button" className={`piece-btn ${sel === i ? 'is-selected' : ''}`} onClick={() => { setSel(i); setRot(0); }} disabled={usedIdx.has(i) || paused} aria-pressed={sel === i} aria-label={`Mảnh ${i + 1} (${PIECES[p].length} ô)${usedIdx.has(i) ? ' – đã đặt' : ''}`}>
            <PieceMini cells={rotateCells(PIECES[p], sel === i ? rot : 0)} color={PIECE_COLORS[i % PIECE_COLORS.length]} />
          </button>
        ))}
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setRot((x) => (x + 1) % 4)} disabled={sel == null || paused}>⟳ Xoay mảnh</button>
      </div>
      <Feedback state={fb} right="Vừa khít! Giỏi quá! 🧩" wrong="Mảnh này không vừa chỗ đó – thử xoay hoặc đặt chỗ khác nhé!" />
    </div>
  );
}

export default function ShapesGame({ level, paused, sound, onFinish, onHud }) {
  const rng = useMemo(() => createRng(Date.now() + level.id * 7), [level.id]);
  useEffect(() => { onHud({ progress: level.type === 'tile' ? '🧩 3 câu đố' : `🔷 ${SHAPE_ROUNDS} câu` }); }, [level.type, onHud]);
  const done = (r) => onFinish({ ...r, completed: true });
  return level.type === 'tile'
    ? <TilePuzzle rng={rng} sound={sound} paused={paused} onDone={done} />
    : <Classify level={level} rng={rng} sound={sound} paused={paused} onDone={done} />;
}
