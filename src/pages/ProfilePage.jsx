import { Link } from 'react-router-dom';
import { useProgress } from '../context/ProgressContext.jsx';
import { TOPICS, getLesson } from '../data/curriculum.js';
import { computeAchievements } from '../data/achievements.js';
import { formatDate } from '../utils/text.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import ProgressRing from '../components/ui/ProgressRing.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';
import { EmptyState } from '../components/ui/StateView.jsx';

export default function ProfilePage() {
  const { state, completedCount, totalLessons, percent, isCompleted } = useProgress();
  const name = state.profile.name.trim();
  const achievements = computeAchievements(state);
  const accuracy = state.practice.answered ? Math.round((state.practice.correct / state.practice.answered) * 100) : null;
  const avgScore = state.tests.length
    ? (state.tests.reduce((s, t) => s + t.score, 0) / state.tests.length).toFixed(1)
    : null;
  const completedList = Object.entries(state.completedLessons)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([id, at]) => ({ lesson: getLesson(id), at }))
    .filter((x) => x.lesson);

  return (
    <div>
      <PageHeader icon="🧒" color="yellow" title={`Hồ sơ học tập${name ? ` của ${name}` : ''}`} subtitle="Theo dõi quá trình học của em.">
        <Link to="/cai-dat" className="btn btn--ghost btn--sm">{name ? 'Đổi tên' : 'Đặt tên của em'}</Link>
      </PageHeader>

      <div className="profile-stats">
        <div className="card profile-ring">
          <ProgressRing value={percent} size={140} label={`Đã học ${percent}%`} />
          <div><strong>{completedCount}/{totalLessons}</strong> bài đã học</div>
        </div>
        <div className="card stat-tile"><span>✏️</span><strong>{state.practice.sessions}</strong><small>lượt luyện tập</small></div>
        <div className="card stat-tile"><span>🎯</span><strong>{accuracy == null ? '—' : `${accuracy}%`}</strong><small>câu trả lời đúng ({state.practice.correct}/{state.practice.answered})</small></div>
        <div className="card stat-tile"><span>📝</span><strong>{avgScore ?? '—'}</strong><small>điểm kiểm tra trung bình ({state.tests.length} bài)</small></div>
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
          <h2>Huy hiệu</h2>
          <div className="grid grid--2" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))' }}>
            {achievements.map((a) => (
              <div key={a.id} className={`achv ${a.unlocked ? 'is-on' : ''}`}>
                <span className="achv__icon" aria-hidden="true">{a.unlocked ? a.icon : '🔒'}</span>
                <strong>{a.title}</strong>
                <small>{a.desc}</small>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
