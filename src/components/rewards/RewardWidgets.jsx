import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useRewards } from '../../hooks/useRewards.js';
import { useProgress } from '../../context/ProgressContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { BADGE_CATEGORIES, XP_RULES } from '../../domain/rewards.js';
import { getLesson } from '../../data/curriculum.js';

const fmtDate = (t) => (t ? new Date(t).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '');

/** Thẻ cấp độ + thanh XP. */
export function LevelCard({ rewards, compact = false }) {
  const { level, xp } = rewards;
  return (
    <section className={`card level-card-xp ${compact ? 'level-card-xp--compact' : ''}`} aria-label={`Cấp ${level.level}: ${level.name}, ${xp} điểm kinh nghiệm`}>
      <div className="level-card-xp__badge" aria-hidden="true"><span>{level.icon}</span><b>{level.level}</b></div>
      <div className="level-card-xp__body">
        <span className="level-card-xp__eyebrow">Cấp {level.level}</span>
        <strong className="level-card-xp__name">{level.name}</strong>
        <div className="xpbar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level.progress * 100)} aria-label="Tiến tới cấp tiếp theo">
          <span style={{ width: `${Math.round(level.progress * 100)}%` }} />
        </div>
        <small>{level.max ? `${xp} XP – cấp cao nhất! 👑` : `${xp} XP · còn ${level.toNext} XP nữa lên cấp ${level.level + 1}`}</small>
      </div>
    </section>
  );
}

/** Chuỗi ngày học + 7 ngày gần nhất. */
export function StreakCard({ rewards }) {
  const { streak } = rewards;
  const days = streak.last14.slice(-7);
  const names = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  return (
    <section className="card streak-card" aria-label={`Chuỗi ${streak.current} ngày học liên tiếp, kỉ lục ${streak.best} ngày`}>
      <div className="streak-card__head">
        <span className={`streak-card__flame ${streak.current ? 'is-on' : ''}`} aria-hidden="true">🔥</span>
        <div>
          <strong className="streak-card__num">{streak.current} ngày</strong>
          <small>{streak.today ? 'Hôm nay em đã học rồi! 🎉' : streak.current ? 'Học hôm nay để giữ chuỗi nhé!' : 'Học hôm nay để bắt đầu chuỗi!'}</small>
        </div>
      </div>
      <ol className="streak-days">
        {days.map((d) => {
          const [y, m, dd] = d.key.split('-').map(Number);
          const wd = new Date(y, m - 1, dd).getDay();
          return <li key={d.key} className={d.active ? 'is-on' : ''} aria-label={`${names[wd]} ${dd}/${m}: ${d.active ? 'có học' : 'chưa học'}`}><span aria-hidden="true">{d.active ? '✓' : ''}</span><small>{names[wd]}</small></li>;
        })}
      </ol>
      <small className="muted">Kỉ lục: {streak.best} ngày liên tiếp</small>
    </section>
  );
}

/** Danh sách nhiệm vụ (ngày hoặc tuần). */
export function QuestList({ title, quests, bonus }) {
  const done = quests.filter((q) => q.done).length;
  return (
    <section className="card quests" aria-label={title}>
      <div className="section__head" style={{ marginBottom: 8 }}>
        <h2 className="quests__title">{title}</h2>
        <span className="badge badge--reward">{done}/{quests.length} · +{bonus} XP mỗi nhiệm vụ</span>
      </div>
      <ul className="quests__list">
        {quests.map((q) => (
          <li key={q.id} className={`quest ${q.done ? 'is-done' : ''}`}>
            <span className="quest__icon" aria-hidden="true">{q.done ? '✅' : q.icon}</span>
            <div className="quest__body">
              <Link to={q.to} className="quest__name">{q.title}</Link>
              <div className="quest__bar" aria-hidden="true"><span style={{ width: `${(q.value / q.target) * 100}%` }} /></div>
            </div>
            <span className="quest__count">{q.value}/{q.target}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Lưới huy hiệu (có thể lọc theo nhóm). */
export function BadgeGrid({ badges, limit, showLocked = true }) {
  const list = (showLocked ? badges : badges.filter((b) => b.unlocked)).slice(0, limit ?? badges.length);
  return (
    <ul className="badge-grid">
      {list.map((b) => (
        <li key={b.id} className={`medal ${b.unlocked ? 'is-on' : ''}`} title={b.unlocked ? `Đạt ngày ${fmtDate(b.unlockedAt)}` : 'Chưa đạt'}>
          <span className="medal__icon" aria-hidden="true">{b.unlocked ? b.icon : '🔒'}</span>
          <strong>{b.title}</strong>
          <small>{b.desc}</small>
          {b.unlocked && <small className="medal__date">✓ {fmtDate(b.unlockedAt)}</small>}
          <span className="sr-only">{b.unlocked ? 'Đã đạt' : 'Chưa đạt'}</span>
        </li>
      ))}
    </ul>
  );
}

export function BadgeSections({ badges }) {
  return BADGE_CATEGORIES.map(([cat, name]) => {
    const list = badges.filter((b) => b.cat === cat);
    return (
      <section key={cat} className="badge-section" aria-label={`Huy hiệu ${name}`}>
        <h3>{name} <small className="muted">({list.filter((b) => b.unlocked).length}/{list.length})</small></h3>
        <BadgeGrid badges={list} />
      </section>
    );
  });
}

/**
 * Theo dõi phần thưởng trong phiên: nhận huy hiệu mới, lên cấp, hoàn thành bài, hoàn thành nhiệm vụ → thông báo + pháo giấy.
 * Chỉ so với lần tính trước TRONG phiên và chỉ khi thay đổi do chính thao tác trên máy này (không thông báo lại khi tải
 * lại trang, khi đồng bộ kéo về tiến độ làm ở máy khác hay khi tab khác vừa lưu).
 */
export function RewardsWatcher() {
  const rewards = useRewards();
  const { progress, changeOrigin } = useProgress();
  const { notify, celebrate } = useToast();
  const prev = useRef(null);
  useEffect(() => {
    if (prev.current && prev.current.progress === progress) return; // không có thay đổi tiến độ mới
    const cur = {
      badges: new Set(rewards.badges.filter((b) => b.unlocked).map((b) => b.id)),
      level: rewards.level.level,
      lessons: new Set(Object.entries(progress.lessons).filter(([, L]) => L.completedAt).map(([id]) => id)),
      quests: new Set([...rewards.daily.quests, ...rewards.weekly.quests].filter((q) => q.done).map((q) => q.id)),
      gen: progress.gen,
      owner: progress.owner?.uid ?? null,
      progress,
    };
    const p = prev.current;
    prev.current = cur;
    // Không thông báo: lần đầu, vừa xoá tiến độ, đổi tài khoản, hoặc thay đổi KHÔNG do thao tác trên máy này
    // (dữ liệu kéo về từ cloud / tab khác, đối chiếu sau khi tải) – thành tích đó đã được báo ở nơi em đạt được.
    if (!p || p.gen !== cur.gen || p.owner !== cur.owner || changeOrigin !== 'local') return;
    let party = false;
    for (const id of cur.lessons) {
      if (!p.lessons.has(id)) {
        const l = getLesson(id);
        notify({ icon: '🌟', title: 'Hoàn thành bài học!', text: `${l ? `Bài ${l.number}. ${l.title}` : 'Bài học'} · +${XP_RULES.lesson} XP`, tone: 'reward' });
        party = true;
      }
    }
    for (const b of rewards.badges) {
      if (b.unlocked && !p.badges.has(b.id)) { notify({ icon: b.icon, title: 'Huy hiệu mới!', text: `${b.title} – ${b.desc}`, tone: 'reward', timeout: 6500 }); party = true; }
    }
    if (cur.level > p.level) { notify({ icon: rewards.level.icon, title: `Lên cấp ${cur.level}!`, text: `Em đã trở thành "${rewards.level.name}".`, tone: 'reward', timeout: 6500 }); party = true; }
    for (const q of [...rewards.daily.quests, ...rewards.weekly.quests]) {
      if (q.done && !p.quests.has(q.id)) notify({ icon: '🎯', title: 'Hoàn thành nhiệm vụ!', text: `${q.title} · +${q.id.startsWith('w-') ? XP_RULES.weeklyQuest : XP_RULES.dailyQuest} XP`, tone: 'brand' });
    }
    if (party) celebrate();
  }, [rewards, progress, changeOrigin, notify, celebrate]);
  return null;
}
