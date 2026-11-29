import { Link } from 'react-router-dom';
import { useProgress } from '../../context/ProgressContext.jsx';
import { getLessonContentStatus } from '../../data/lessonContent.js';

/** Một dòng bài học: số bài, tên, trang SGK, trạng thái + nút đánh dấu hoàn thành. */
export default function LessonItem({ lesson, showToggle = true, to }) {
  const { isCompleted, toggleLessonComplete } = useProgress();
  const done = isCompleted(lesson.id);
  return (
    <li className={`lesson-item ${done ? 'is-done' : ''}`}>
      <Link to={to || `/kien-thuc/${lesson.id}`} className="lesson-item__link">
        <span className="lesson-item__num" aria-hidden="true">{done ? '✓' : lesson.number}</span>
        <span className="lesson-item__body">
          <span className="lesson-item__title">Bài {lesson.number}. {lesson.title}</span>
          <span className="lesson-item__meta">
            Chủ đề {lesson.topicNumber} · SGK trang {lesson.page}–{lesson.endPage}
            {getLessonContentStatus(lesson.id) === 'verified' && <span className="lesson-item__tag"> · 📘 Có bài giảng</span>}
          </span>
        </span>
      </Link>
      {showToggle && (
        <button
          type="button"
          className={`check-btn ${done ? 'is-on' : ''}`}
          onClick={() => toggleLessonComplete(lesson.id)}
          aria-pressed={done}
          aria-label={done ? `Bỏ đánh dấu hoàn thành bài ${lesson.number}` : `Đánh dấu đã học bài ${lesson.number}`}
          title={done ? 'Đã hoàn thành – bấm để bỏ đánh dấu' : 'Đánh dấu đã học'}
        >
          {done ? '✓' : ''}
        </button>
      )}
    </li>
  );
}
