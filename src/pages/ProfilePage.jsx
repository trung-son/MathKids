import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useProgress } from '../context/ProgressContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSession } from '../context/SessionContext.jsx';
import { useRewards } from '../hooks/useRewards.js';
import { TOPICS, getLesson } from '../data/curriculum.js';
import { GAMES } from '../games/catalog.js';
import { gameSessions } from '../domain/games.js';
import { activityEvents } from '../domain/rewards.js';
import { formatDate } from '../utils/text.js';
import ProgressRing from '../components/ui/ProgressRing.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';
import { EmptyState } from '../components/ui/StateView.jsx';
import AvatarPicker, { AvatarFace } from '../components/account/AvatarPicker.jsx';
import { LevelCard, BadgeGrid } from '../components/rewards/RewardWidgets.jsx';
import { Stars } from '../games/kit.jsx';

const dt = (t) => new Date(t).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function ProfilePage() {
  const { state, progress, completedCount, totalLessons, percent, isCompleted } = useProgress();
  const auth = useAuth();
  const session = useSession();
  const rewards = useRewards();
  const [picking, setPicking] = useState(false);
  const name = state.profile.name.trim();
  const accuracy = state.practice.answered ? Math.round((state.practice.correct / state.practice.answered) * 100) : null;
  const avgScore = state.tests.length ? (state.tests.reduce((s, t) => s + t.score, 0) / state.tests.length).toFixed(1) : null;
  const completedList = Object.entries(state.completedLessons).sort((a, b) => b[1] - a[1]).slice(0, 6)
    .map(([id, at]) => ({ lesson: getLesson(id), at })).filter((x) => x.lesson);
  const practice = (progress.practiceSessions || []).filter((s) => s.kind === 'session').sort((a, b) => b.at - a.at).slice(0, 8);
  const games = gameSessions(progress).reverse().slice(0, 8);
  const tests = state.tests.slice(0, 8);
  const firstActivity = activityEvents(progress).find((e) => !e.legacy)?.t;
  const joined = session.kind === 'account' ? auth.user?.createdAt : firstActivity;
  const unlocked = rewards.badges.filter((b) => b.unlocked).sort((a, b) => b.unlockedAt - a.unlockedAt);

  return (
    <div>
      <section className="card profile-hero page-enter">
        <AvatarFace size={104} className="profile-hero__face" />
        <div style={{ flex: 1, minWidth: 220 }}>
          <h1>Hồ sơ học tập{name ? ` của ${name}` : ''}</h1>
          <p>{session.kind === 'account' ? 'Tài khoản MathKids – tiến độ được đồng bộ trên mọi máy.' : 'Chế độ khách – tiến độ chỉ lưu trên máy này.'}</p>
          <div className="profile-hero__meta">
            <span className="hero-chip"><span aria-hidden="true">{rewards.level.icon}</span> Cấp {rewards.level.level} – {rewards.level.name}</span>
            {joined ? <span className="hero-chip"><span aria-hidden="true">📅</span> {session.kind === 'account' ? 'Tham gia' : 'Bắt đầu học'}: {new Date(joined).toLocaleDateString('vi-VN')}</span> : null}
            <span className="hero-chip"><span aria-hidden="true">🔥</span> Kỉ lục {rewards.streak.best} ngày</span>
          </div>
        </div>
        <div className="row">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPicking((p) => !p)} aria-expanded={picking}>🖼️ {picking ? 'Xong' : 'Đổi ảnh đại diện'}</button>
          <Link to="/cai-dat" className="btn btn--ghost btn--sm">{name ? 'Đổi tên' : 'Đặt tên của em'}</Link>
        </div>
      </section>
      {picking && <section className="card" style={{ marginTop: 16 }} aria-label="Chọn ảnh đại diện"><AvatarPicker /></section>}

      <div className="profile-stats stagger" style={{ marginTop: 20 }}>
        <div className="card profile-ring">
          <ProgressRing value={percent} size={140} label={`Đã học ${percent}%`} />
          <div><strong>{completedCount}/{totalLessons}</strong> bài đã học</div>
        </div>
        <div className="card stat-tile"><span>✏️</span><strong>{state.practice.sessions}</strong><small>lượt luyện tập</small></div>
        <div className="card stat-tile"><span>🎯</span><strong>{accuracy == null ? '—' : `${accuracy}%`}</strong><small>câu luyện tập đúng ({state.practice.correct}/{state.practice.answered})</small></div>
        <div className="card stat-tile"><span>📝</span><strong>{avgScore ?? '—'}</strong><small>điểm kiểm tra trung bình ({state.tests.length} bài)</small></div>
        <div className="card stat-tile"><span>🎮</span><strong>{gameSessions(progress).length}</strong><small>lượt chơi trò chơi</small></div>
      </div>

      <div className="achv-top" style={{ marginTop: 24 }}>
        <LevelCard rewards={rewards} />
        <section className="card">
          <div className="section__head"><h2>Huy hiệu mới nhất</h2><Link to="/thanh-tich" className="section__link">Tất cả →</Link></div>
          {unlocked.length ? <BadgeGrid badges={unlocked} limit={4} /> : <p className="muted small">Chưa có huy hiệu nào. Học xong một bài để nhận huy hiệu đầu tiên nhé!</p>}
        </section>
      </div>

      <section className="section" style={{ marginTop: 28 }}>
        <div className="section__head"><h2>Tiến độ theo chủ đề</h2></div>
        <div className="card">
          <ul className="topic-progress">
            {TOPICS.map((t) => {
              const done = t.lessonIds.filter(isCompleted).length;
              return (
                <li key={t.id} data-color={t.color}>
                  <span className="emoji-tile" aria-hidden="true">{t.icon}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="row" style={{ justifyContent: 'space-between' }}>
                      <Link to={`/kien-thuc#${t.id}`}><strong>Chủ đề {t.number}.</strong> {t.title}</Link>
                      <span className="small muted">{done}/{t.lessonIds.length}</span>
                    </div>
                    <ProgressBar value={(done / t.lessonIds.length) * 100} size="sm" label={`Chủ đề ${t.number}`} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <div className="home-split">
        <section className="card">
          <h2>Bài hoàn thành gần đây</h2>
          {completedList.length ? (
            <ul className="plain-list">
              {completedList.map(({ lesson, at }) => (
                <li key={lesson.id}>
                  <Link to={`/kien-thuc/${lesson.id}`}>✓ Bài {lesson.number}. {lesson.title}</Link>
                  <small className="muted">{formatDate(at)}</small>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon="📘" title="Chưa hoàn thành bài nào" text="Em vào mục Kiến thức và học lần lượt 8 phần của một bài. Đến phần cuối, em bấm “Hoàn thành bài”. Bài đã học xong sẽ hiện ở đây." />
          )}
        </section>
        <section className="card">
          <h2>Kết quả kiểm tra</h2>
          {tests.length ? (
            <div className="table-scroll">
              <table className="history-table">
                <thead><tr><th scope="col">Ngày</th><th scope="col">Bài</th><th scope="col">Điểm</th></tr></thead>
                <tbody>
                  {tests.map((t) => (
                    <tr key={t.id}><td>{formatDate(t.finishedAt)}</td><td><Link to={`/kiem-tra/ket-qua/${t.id}`}>{t.title}</Link></td><td><strong>{t.score}</strong>/10</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <EmptyState icon="📝" title="Chưa làm bài kiểm tra" text="Thử sức với một bài kiểm tra ngắn nhé!" action={<Link to="/kiem-tra" className="btn btn--sm">Làm bài kiểm tra</Link>} />}
        </section>
      </div>

      <div className="home-split">
        <section className="card">
          <h2>Lịch sử luyện tập</h2>
          {practice.length ? (
            <div className="table-scroll">
              <table className="history-table">
                <thead><tr><th scope="col">Thời gian</th><th scope="col">Số câu</th><th scope="col">Đúng</th></tr></thead>
                <tbody>
                  {practice.map((s) => {
                    const ok = (s.items || []).filter((i) => i.correct).length;
                    return <tr key={s.id}><td>{dt(s.at)}</td><td>{(s.items || []).length}</td><td><strong>{ok}</strong></td></tr>;
                  })}
                </tbody>
              </table>
            </div>
          ) : <EmptyState icon="✏️" title="Chưa luyện tập" text="Vào mục Bài tập để luyện 10 câu nhé!" action={<Link to="/bai-tap" className="btn btn--sm">Luyện tập</Link>} />}
        </section>
        <section className="card">
          <h2>Lịch sử trò chơi</h2>
          {games.length ? (
            <div className="table-scroll">
              <table className="history-table">
                <thead><tr><th scope="col">Thời gian</th><th scope="col">Trò chơi</th><th scope="col">Kết quả</th></tr></thead>
                <tbody>
                  {games.map((g) => (
                    <tr key={g.id}>
                      <td>{dt(g.at)}</td>
                      <td>{GAMES.find((x) => x.id === g.gameId)?.title || g.gameId} · màn {g.level}</td>
                      <td>{g.completed ? <Stars value={g.stars} size="sm" /> : '—'} <small className="muted">{g.score} điểm</small></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <EmptyState icon="🎮" title="Chưa chơi trò chơi" text="Có 8 trò chơi luyện Toán đang chờ em!" action={<Link to="/tro-choi" className="btn btn--sm">Chơi ngay</Link>} />}
        </section>
      </div>
    </div>
  );
}
