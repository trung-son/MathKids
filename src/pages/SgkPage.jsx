import { useMemo, useState } from 'react';
import { TOPICS, getLessonsOfTopic, CURRICULUM_SOURCE } from '../data/curriculum.js';
import { matchesQuery } from '../utils/text.js';
import { sgkLessonPath, SGK_BOOKS } from '../data/sgk.js';
import PageHeader from '../components/ui/PageHeader.jsx';
import SearchInput from '../components/ui/SearchInput.jsx';
import LessonItem from '../components/curriculum/LessonItem.jsx';
import { EmptyState } from '../components/ui/StateView.jsx';
import { OfficialBadge } from '../components/ui/DataBadge.jsx';

export default function SgkPage() {
  const [query, setQuery] = useState('');
  const [book, setBook] = useState(0); // 0 = cả hai tập
  const groups = useMemo(
    () =>
      TOPICS.filter((t) => !book || t.book === book).map((t) => {
        const topicMatch = matchesQuery(`chu de ${t.number} ${t.title}`, query);
        const lessons = getLessonsOfTopic(t.id).filter(
          (l) => topicMatch || matchesQuery(`bai ${l.number} ${l.title} trang ${l.page}`, query),
        );
        return { topic: t, lessons };
      }).filter((g) => g.lessons.length),
    [query, book],
  );

  return (
    <div>
      <PageHeader icon="📖" color="teal" title="Sách giáo khoa" subtitle={`${CURRICULUM_SOURCE.subject} – ${CURRICULUM_SOURCE.series} (${CURRICULUM_SOURCE.publisher})`}>
        <OfficialBadge text="Bản PDF SGK" />
      </PageHeader>

      <div className="toolbar">
        <div style={{ flex: 1, minWidth: 240 }}>
          <SearchInput value={query} onChange={setQuery} placeholder="Tìm bài trong SGK, ví dụ: lít, bảng chia 5…" label="Tìm bài trong SGK" />
        </div>
      </div>
      <div className="chips" role="group" aria-label="Chọn tập sách" style={{ margin: '12px 0' }}>
        <button type="button" className="chip" aria-pressed={book === 0} onClick={() => setBook(0)}>📚 Cả hai tập</button>
        {Object.values(SGK_BOOKS).map((b) => (
          <button key={b.id} type="button" className="chip" aria-pressed={book === b.id} onClick={() => setBook(b.id)}>📘 {b.label} (chủ đề {TOPICS.filter((t) => t.book === b.id).map((t) => t.number).join('–').replace(/–.*–/, '–')})</button>
        ))}
      </div>
      <p className="muted small">Chọn một bài để mở đúng trang trong sách – không cần mở cả quyển.</p>

      {groups.length === 0 ? (
        <EmptyState
          icon="📕"
          title="Không tìm thấy bài"
          text={`Không có bài nào khớp với “${query}”.`}
          action={<button type="button" className="btn btn--ghost" onClick={() => setQuery('')}>Xoá tìm kiếm</button>}
        />
      ) : (
        <div className="stack">
          {groups.map(({ topic, lessons }) => (
            <section key={topic.id} className="card topic-block" data-color={topic.color} aria-labelledby={`sgk-${topic.id}`}>
              <div className="topic-block__head is-static">
                <span className="emoji-tile" aria-hidden="true">{topic.icon}</span>
                <span className="topic-block__title" id={`sgk-${topic.id}`}>
                  <small>Chủ đề {topic.number}</small>
                  <strong>{topic.title}</strong>
                </span>
              </div>
              <ul className="lesson-list">
                {lessons.map((l) => <LessonItem key={l.id} lesson={l} sequential={false} to={sgkLessonPath(l.id)} />)}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
