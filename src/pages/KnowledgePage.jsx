import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { TOPICS, getLessonsOfTopic, CURRICULUM_SOURCE } from '../data/curriculum.js';
import { useProgress } from '../context/ProgressContext.jsx';
import { matchesQuery } from '../utils/text.js';
import { countVerifiedLessons } from '../data/lessonContent.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import SearchInput from '../components/ui/SearchInput.jsx';
import ProgressBar from '../components/ui/ProgressBar.jsx';
import LessonItem from '../components/curriculum/LessonItem.jsx';
import { EmptyState } from '../components/ui/StateView.jsx';
import { OfficialBadge } from '../components/ui/DataBadge.jsx';

const FILTERS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'todo', label: 'Chưa học' },
  { id: 'done', label: 'Đã học' },
];

export default function KnowledgePage() {
  const { hash } = useLocation();
  const { completedCount, totalLessons, percent, isCompleted } = useProgress();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [collapsed, setCollapsed] = useState({});

  // Mở & cuộn tới chủ đề khi có #chu-de-x
  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    setCollapsed((c) => ({ ...c, [id]: false }));
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    return () => clearTimeout(t);
  }, [hash]);

  const groups = useMemo(
    () =>
      TOPICS.map((topic) => {
        const all = getLessonsOfTopic(topic.id);
        const topicMatch = matchesQuery(`chu de ${topic.number} ${topic.title}`, query);
        const lessons = all.filter((l) => {
          if (filter === 'done' && !isCompleted(l.id)) return false;
          if (filter === 'todo' && isCompleted(l.id)) return false;
          return topicMatch || matchesQuery(`bai ${l.number} ${l.title}`, query);
        });
        return { topic, all, lessons };
      }).filter((g) => g.lessons.length > 0),
    [query, filter, isCompleted],
  );

  const searching = query.trim() !== '' || filter !== 'all';

  return (
    <div>
      <PageHeader
        icon="📚"
        color="green"
        title="Kiến thức"
        subtitle={`Chương trình Toán lớp 2 – ${CURRICULUM_SOURCE.series}`}
      >
        <OfficialBadge text="Theo mục lục SGK" />
      </PageHeader>

      <div className="card knowledge-summary">
        <div style={{ flex: 1, minWidth: 220 }}>
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
            <strong>Tiến độ toàn chương trình</strong>
            <span className="muted small">{completedCount}/{totalLessons} bài · {percent}%</span>
          </div>
          <ProgressBar value={percent} label="Tiến độ toàn chương trình" />
        </div>
        <span className="badge badge--done" title="Số bài đã có bài giảng được đối chiếu với SGK">
          📘 {countVerifiedLessons()}/{totalLessons} bài có bài giảng
        </span>
      </div>

      <div className="toolbar">
        <div style={{ flex: 1, minWidth: 240 }}>
          <SearchInput value={query} onChange={setQuery} placeholder="Tìm bài học, ví dụ: bảng nhân, ki-lô-gam…" label="Tìm kiếm bài học" />
        </div>
        <div className="chips" role="group" aria-label="Lọc bài học">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" className="chip" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {groups.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="Không tìm thấy bài học"
          text={query ? `Không có bài nào khớp với “${query}”. Thử từ khoá khác nhé!` : 'Chưa có bài nào trong mục này.'}
          action={<button type="button" className="btn btn--ghost" onClick={() => { setQuery(''); setFilter('all'); }}>Xem tất cả bài</button>}
        />
      ) : (
        <div className="stack">
          {groups.map(({ topic, all, lessons }) => {
            const done = all.filter((l) => isCompleted(l.id)).length;
            const isOpen = searching || !collapsed[topic.id];
            return (
              <section key={topic.id} id={topic.id} className="card topic-block" data-color={topic.color}>
                <button
                  type="button"
                  className="topic-block__head"
                  onClick={() => setCollapsed((c) => ({ ...c, [topic.id]: !c[topic.id] }))}
                  aria-expanded={isOpen}
                  aria-controls={`${topic.id}-list`}
                  disabled={searching}
                >
                  <span className="emoji-tile" aria-hidden="true">{topic.icon}</span>
                  <span className="topic-block__title">
                    <small>Chủ đề {topic.number}</small>
                    <strong>{topic.title}</strong>
                  </span>
                  <span className="topic-block__count">
                    <span className="small muted">{done}/{all.length}</span>
                    <ProgressBar value={(done / all.length) * 100} size="sm" label={`Tiến độ chủ đề ${topic.number}`} />
                  </span>
                  {!searching && <span className={`chev ${isOpen ? 'is-open' : ''}`} aria-hidden="true">▾</span>}
                </button>
                {isOpen && (
                  <ul className="lesson-list" id={`${topic.id}-list`}>
                    {lessons.map((l) => <LessonItem key={l.id} lesson={l} />)}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
