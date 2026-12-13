import { useEffect, useMemo, useState } from 'react';
import { createRng } from '../logic/common.js';
import { OBSTACLES, CHECKPOINTS, HEARTS, obstacleQuestion, starsByMistakes } from '../logic/games.js';
import { ChoiceGrid, Feedback, useLater } from '../kit.jsx';

/**
 * VƯỢT CHƯỚNG NGẠI VẬT – bạn nhỏ chạy tới chướng ngại vật thì dừng; trả lời đúng để nhảy qua.
 * 3 trái tim; sai mất 1 tim; hết tim thì quay lại cờ lưu gần nhất (🚩 sau chướng ngại vật thứ 3 và thứ 6) với 3 tim mới.
 */
export default function ObstacleGame({ level, paused, sound, onFinish, onHud }) {
  const rng = useMemo(() => createRng(Date.now() + level.id * 19), [level.id]);
  const total = OBSTACLES.length;
  const [pos, setPos] = useState(0); // số chướng ngại vật đã vượt
  const [phase, setPhase] = useState('run'); // run | ask | jump | fall
  const [q, setQ] = useState(() => obstacleQuestion(rng, level));
  const [hearts, setHearts] = useState(HEARTS);
  const [checkpoint, setCheckpoint] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [picked, setPicked] = useState(null);
  const [fb, setFb] = useState(null);
  const [msg, setMsg] = useState('');
  const later = useLater();

  useEffect(() => { onHud({ progress: `🏃 ${pos}/${total}`, score: Math.max(0, pos * 15 - mistakes * 3), extra: `${'❤️'.repeat(hearts)}${'🤍'.repeat(HEARTS - hearts)}` }); }, [pos, hearts, mistakes, total, onHud]);

  // chạy tới chướng ngại vật tiếp theo
  useEffect(() => {
    if (phase !== 'run' || paused) return;
    later(() => setPhase('ask'), 900);
  }, [phase, pos, paused]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (c) => {
    if (phase !== 'ask' || picked != null || paused) return;
    setPicked(c);
    if (c === q.answer) {
      sound('correct'); setFb('right'); setPhase('jump');
      later(() => {
        const n = pos + 1;
        setPicked(null); setFb(null);
        if (CHECKPOINTS.includes(n)) { setCheckpoint(n); setMsg('🚩 Đã lưu ở cờ!'); later(() => setMsg(''), 1600); }
        if (n >= total) {
          setPos(n);
          onFinish({ stars: starsByMistakes(mistakes), score: Math.max(0, total * 15 - mistakes * 3), correct: total, total: total + mistakes, completed: true, message: 'Em đã về tới lâu đài! 🏰' });
          return;
        }
        setPos(n); setQ(obstacleQuestion(rng, level)); setPhase('run');
      }, 800);
    } else {
      sound('wrong'); setFb('wrong'); setMistakes((m) => m + 1);
      const h = hearts - 1;
      setHearts(h);
      later(() => {
        setPicked(null); setFb(null); setQ(obstacleQuestion(rng, level));
        if (h <= 0) {
          setPhase('fall'); setMsg(`Hết tim rồi! Quay lại ${checkpoint ? `cờ số ${CHECKPOINTS.indexOf(checkpoint) + 1}` : 'vạch xuất phát'} nhé.`);
          later(() => { setPos(checkpoint); setHearts(HEARTS); setMsg(''); setPhase('run'); }, 1800);
        }
      }, 1100);
    }
  };

  const slot = (i) => `${(i + 1) * 11}%`;
  const runnerLeft = phase === 'jump' ? `calc(${slot(pos)} - 1%)` : phase === 'run' ? `calc(${slot(pos)} - 6%)` : `calc(${slot(pos)} - 6%)`;
  return (
    <div className="obstacle">
      <div className="course" role="img" aria-label={`Đã vượt ${pos} trên ${total} chướng ngại vật, còn ${hearts} tim.`}>
        <div className="course__ground" />
        {OBSTACLES.map((o, i) => (
          <span key={i} className={`course__obj ${i < pos ? 'is-passed' : ''}`} style={{ left: slot(i) }} aria-hidden="true">{o}</span>
        ))}
        {CHECKPOINTS.map((c) => <span key={c} className={`course__flag ${checkpoint >= c ? 'is-saved' : ''}`} style={{ left: `calc(${slot(c - 1)} + 5%)` }} aria-hidden="true">🚩</span>)}
        <span className="course__castle" aria-hidden="true">🏰</span>
        <span className={`course__runner course__runner--${phase}`} style={{ left: pos >= total ? '92%' : runnerLeft }} aria-hidden="true">🏃</span>
      </div>
      {msg && <p className="course__msg" role="status">{msg}</p>}
      {phase === 'ask' || phase === 'jump' ? (
        <div className="obstacle__ask">
          <p className="game-question__text game-question__text--sm">{q.prompt}</p>
          <ChoiceGrid choices={q.choices} picked={picked} answer={picked != null ? q.answer : null} onPick={pick} disabled={picked != null || paused || phase !== 'ask'} label="Chọn đáp án để vượt qua" columns={3} />
        </div>
      ) : (
        <p className="obstacle__wait" aria-live="polite">{phase === 'fall' ? '😵 Ôi!' : 'Đang chạy… 🏃'}</p>
      )}
      <Feedback state={fb} right="Nhảy qua rồi! 🦘" wrong={`Ui da! Mất 1 tim. ${q.answer ? '' : ''}`} />
    </div>
  );
}
