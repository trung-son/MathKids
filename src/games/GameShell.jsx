import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProgress } from '../context/ProgressContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { gameStats } from '../domain/games.js';
import { XP_RULES } from '../domain/rewards.js';
import { useModalFocus } from '../hooks/useModalFocus.js';
import { playSound, soundEnabled, setSoundEnabled } from './sound.js';
import { Stars } from './kit.jsx';

/**
 * KHUNG CHUNG CỦA MỘT TRÒ CHƠI:
 *   giới thiệu → cách chơi, luật → chọn màn (màn sau mở khi màn trước đạt ≥ 1 sao) → đếm ngược 3-2-1 → chơi
 *   (thanh trạng thái, tạm dừng, âm thanh tuỳ chọn) → kết thúc (sao, điểm, XP, kỉ lục) → chơi lại / màn tiếp theo.
 * Kết quả được lưu vào tiến độ (đồng bộ theo tài khoản). Thoát giữa chừng: không lưu.
 * Thành phần trò chơi nhận: { level, paused, sound(name), onFinish({ score, stars, correct, total, completed }), onHud({...}) }.
 */
export default function GameShell({ game }) {
  const { progress, recordGame } = useProgress();
  const { celebrate, notify } = useToast();
  const stats = gameStats(progress, game.id, game.levels.length);
  const [phase, setPhase] = useState('intro'); // intro | countdown | play | result
  const [levelId, setLevelId] = useState(() => stats.unlocked);
  const [count, setCount] = useState(3);
  const [paused, setPaused] = useState(false);
  const [runId, setRunId] = useState(0);
  const [hud, setHud] = useState({});
  const [result, setResult] = useState(null);
  const [sound, setSound] = useState(soundEnabled);
  const activeMs = useRef(0);
  const resumedAt = useRef(0);
  const pauseBox = useRef(null);
  const pauseBtn = useRef(null);
  const level = game.levels.find((l) => l.id === levelId) || game.levels[0];
  const Game = game.Component;

  const toggleSound = () => { setSoundEnabled(!sound); setSound(!sound); if (!sound) setTimeout(() => playSound('tick'), 30); };
  const sfx = useCallback((name) => playSound(name), []);

  const start = (lv = levelId) => {
    setLevelId(lv);
    setResult(null);
    setHud({});
    setPaused(false);
    setCount(3);
    setPhase('countdown');
  };

  // đếm ngược 3-2-1
  useEffect(() => {
    if (phase !== 'countdown') return undefined;
    if (count <= 0) {
      activeMs.current = 0;
      resumedAt.current = performance.now();
      setRunId((r) => r + 1);
      setPhase('play');
      return undefined;
    }
    playSound('tick');
    const t = setTimeout(() => setCount((c) => c - 1), 650);
    return () => clearTimeout(t);
  }, [phase, count]);

  const pause = useCallback(() => {
    if (phase !== 'play') return;
    setPaused((p) => {
      if (!p) activeMs.current += performance.now() - resumedAt.current;
      return true;
    });
  }, [phase]);
  const resume = useCallback(() => {
    resumedAt.current = performance.now();
    setPaused(false);
  }, []);
  useModalFocus(paused && phase === 'play', pauseBox, resume, pauseBtn);

  // ẩn tab → tự tạm dừng; Esc → tạm dừng
  useEffect(() => {
    if (phase !== 'play') return undefined;
    const onVis = () => { if (document.visibilityState === 'hidden') pause(); };
    const onKey = (e) => { if (e.key === 'Escape' && !paused) { e.preventDefault(); pause(); } };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('visibilitychange', onVis); window.removeEventListener('keydown', onKey); };
  }, [phase, paused, pause]);

  const finish = useCallback((r) => {
    const durationSec = Math.round((activeMs.current + performance.now() - resumedAt.current) / 1000);
    const completed = r.completed !== false;
    const prevBest = stats.bestScore;
    const out = { ...r, completed, level: level.id, durationSec, newBest: r.score > prevBest && stats.plays > 0, xp: completed ? XP_RULES.gameCompleted + XP_RULES.gamePerStar * (r.stars || 0) : XP_RULES.gamePlayed };
    recordGame({ gameId: game.id, level: level.id, score: r.score || 0, stars: r.stars || 0, correct: r.correct || 0, total: r.total || 0, durationSec, completed });
    playSound((r.stars || 0) >= 1 ? 'win' : 'lose');
    if ((r.stars || 0) >= 2) celebrate();
    // mở khoá màn tiếp theo lần đầu
    const next = game.levels.find((l) => l.id === level.id + 1);
    if (next && completed && (r.stars || 0) >= 1 && stats.unlocked <= level.id) {
      notify({ icon: '🔓', title: 'Mở khoá màn mới!', text: `Màn ${next.id}: ${next.name}`, tone: 'reward' });
    }
    setResult(out);
    setPhase('result');
  }, [game.id, game.levels, level.id, recordGame, celebrate, notify, stats.bestScore, stats.plays, stats.unlocked]);

  const restart = () => start(level.id);
  const quit = () => { setPaused(false); setPhase('intro'); };
  const nextLevel = game.levels.find((l) => l.id === level.id + 1);
  const nextUnlocked = nextLevel && (result?.stars || 0) >= 1;

  return (
    <div className={`game-shell game-shell--${phase}`} data-color={game.color}>
      {phase === 'intro' && (
        <div className="game-intro stagger">
          <div className="game-intro__hero">
            <div className="game-intro__art" aria-hidden="true">{game.icon}</div>
            <div className="game-intro__text">
              <h1>{game.title}</h1>
              <p>{game.desc}</p>
              <div className="chips">{game.skills.map((s) => <span key={s} className="badge badge--explore">{s}</span>)}</div>
            </div>
          </div>
          <div className="game-intro__cols">
            <section className="game-box" aria-labelledby="howto">
              <h2 id="howto">🧭 Cách chơi</h2>
              <ol className="game-steps">{game.howTo.map((s) => <li key={s}>{s}</li>)}</ol>
              <h3 className="game-box__sub">📜 Luật chơi</h3>
              <ul className="game-rules">{game.rules.map((s) => <li key={s}>{s}</li>)}</ul>
            </section>
            <section className="game-box" aria-labelledby="levels">
              <h2 id="levels">🗺️ Chọn màn chơi</h2>
              <ul className="level-list">
                {game.levels.map((lv) => {
                  const locked = lv.id > stats.unlocked;
                  const best = stats.bestStars[lv.id] || 0;
                  return (
                    <li key={lv.id}>
                      <button
                        type="button"
                        className={`level-card ${lv.id === level.id ? 'is-selected' : ''} ${locked ? 'is-locked' : ''}`}
                        onClick={() => !locked && setLevelId(lv.id)}
                        aria-pressed={lv.id === level.id}
                        disabled={locked}
                        aria-label={`Màn ${lv.id}: ${lv.name}. ${locked ? 'Chưa mở khoá – hoàn thành màn trước để mở.' : `Đạt ${best} sao.`}`}
                      >
                        <span className="level-card__num" aria-hidden="true">{locked ? '🔒' : lv.icon || lv.id}</span>
                        <span className="level-card__body">
                          <strong>Màn {lv.id}: {lv.name}</strong>
                          <small>{lv.desc}</small>
                        </span>
                        {!locked && <Stars value={best} size="sm" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="game-intro__actions">
                <button type="button" className="btn btn--brand btn--lg" onClick={() => start()}>▶ Chơi màn {level.id}</button>
                <button type="button" className="btn btn--ghost" onClick={toggleSound} aria-pressed={sound}>{sound ? '🔊 Âm thanh: bật' : '🔇 Âm thanh: tắt'}</button>
              </div>
              <p className="small muted" style={{ margin: 0 }}>
                {stats.plays ? `Em đã chơi ${stats.plays} lượt · Điểm cao nhất: ${stats.bestScore} · Tổng sao: ${stats.totalStars}` : 'Em chưa chơi trò này. Bắt đầu thôi!'}
              </p>
            </section>
          </div>
        </div>
      )}

      {phase !== 'intro' && <h1 className="sr-only">{game.title}</h1>}
      {phase === 'countdown' && (
        <div className="game-countdown" role="status" aria-live="assertive">
          <span key={count} className="game-countdown__num">{count > 0 ? count : 'Bắt đầu!'}</span>
          <p>Màn {level.id}: {level.name}</p>
        </div>
      )}

      {phase === 'play' && (
        <div className="game-play">
          <div className="game-hud">
            <span className="game-hud__title"><span aria-hidden="true">{game.icon}</span> Màn {level.id}: {level.name}</span>
            {hud.progress && <span className="game-hud__chip">{hud.progress}</span>}
            {hud.score != null && <span className="game-hud__chip game-hud__chip--score">⭐ {hud.score}</span>}
            {hud.extra && <span className="game-hud__chip">{hud.extra}</span>}
            <span className="spacer" />
            <button type="button" className="icon-btn" onClick={toggleSound} aria-pressed={sound} aria-label={sound ? 'Tắt âm thanh' : 'Bật âm thanh'} title={sound ? 'Tắt âm thanh' : 'Bật âm thanh'}>{sound ? '🔊' : '🔇'}</button>
            <button type="button" className="btn btn--ghost btn--sm" ref={pauseBtn} onClick={pause}>⏸ Tạm dừng</button>
          </div>
          <div className="game-stage" aria-hidden={paused ? 'true' : undefined}>
            <Suspense fallback={<div className="game-loading"><div className="spinner" /> Đang tải trò chơi…</div>}>
              <Game key={runId} level={level} paused={paused} sound={sfx} onFinish={finish} onHud={setHud} />
            </Suspense>
          </div>
          {paused && (
            <div className="modal" role="dialog" aria-modal="true" aria-labelledby="pause-title" onClick={resume}>
              <div className="modal__box card" ref={pauseBox} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
                <h2 id="pause-title">⏸ Tạm dừng</h2>
                <p>Em nghỉ một chút nhé. Bấm "Chơi tiếp" khi sẵn sàng.</p>
                <div className="row" style={{ justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn--ghost" onClick={quit}>🚪 Thoát màn</button>
                  <button type="button" className="btn btn--ghost" onClick={restart}>↺ Chơi lại</button>
                  <button type="button" className="btn btn--brand" onClick={resume} data-autofocus>▶ Chơi tiếp</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {phase === 'result' && result && (
        <div className="game-result" role="status" aria-live="polite">
          <div className="game-result__stars"><Stars value={result.stars} size="xl" label={`Em đạt ${result.stars} trên 3 sao`} /></div>
          <h2>{result.stars >= 3 ? 'Xuất sắc! 🏆' : result.stars === 2 ? 'Giỏi lắm! 🎉' : result.stars === 1 ? 'Hoàn thành rồi! 👍' : 'Cố lên, thử lại nhé! 💪'}</h2>
          <p className="game-result__sub">Màn {level.id}: {level.name}{result.newBest ? ' · 🎖️ Kỉ lục mới!' : ''}</p>
          <dl className="game-result__stats">
            <div><dt>Điểm</dt><dd>{result.score}</dd></div>
            <div><dt>Đúng</dt><dd>{result.correct}/{result.total}</dd></div>
            <div><dt>Thời gian</dt><dd>{Math.floor(result.durationSec / 60)}:{String(result.durationSec % 60).padStart(2, '0')}</dd></div>
            <div><dt>Kinh nghiệm</dt><dd>+{result.xp} XP</dd></div>
          </dl>
          {result.message && <p className="game-result__msg">{result.message}</p>}
          <div className="row" style={{ justifyContent: 'center' }}>
            <button type="button" className="btn btn--brand" onClick={restart} data-autofocus>↺ Chơi lại</button>
            {nextUnlocked && <button type="button" className="btn btn--explore" onClick={() => start(nextLevel.id)}>Màn tiếp theo →</button>}
            <button type="button" className="btn btn--ghost" onClick={() => setPhase('intro')}>🗺️ Chọn màn</button>
            <Link to="/tro-choi" className="btn btn--ghost">🎮 Trò chơi khác</Link>
          </div>
        </div>
      )}
    </div>
  );
}
