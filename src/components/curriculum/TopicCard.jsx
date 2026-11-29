import { Link } from 'react-router-dom';
import ProgressBar from '../ui/ProgressBar.jsx';
import { useProgress } from '../../context/ProgressContext.jsx';

export default function TopicCard({ topic }) {
  const { isCompleted } = useProgress();
  const done = topic.lessonIds.filter(isCompleted).length;
  const total = topic.lessonIds.length;
  return (
    <Link to={`/kien-thuc#${topic.id}`} className="card card--hover card-link topic-card" data-color={topic.color}>
      <div className="row" style={{ flexWrap: 'nowrap' }}>
        <span className="emoji-tile" aria-hidden="true">{topic.icon}</span>
        <div style={{ minWidth: 0 }}>
          <div className="topic-card__num">Chủ đề {topic.number}</div>
          <h3 className="topic-card__title">{topic.title}</h3>
        </div>
      </div>
      <div className="topic-card__foot">
        <ProgressBar value={(done / total) * 100} size="sm" label={`Tiến độ chủ đề ${topic.number}`} />
        <span className="small muted">{done}/{total} bài</span>
      </div>
    </Link>
  );
}
