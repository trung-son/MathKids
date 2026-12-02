import { Link } from 'react-router-dom';
import { useProgress } from '../../context/ProgressContext.jsx';
import { getLessonContentStatus } from '../../data/lessonContent.js';

/**
 * Một dòng bài học: số bài, tên, trang SGK và trạng thái học.
 * Cả 75 bài đều mở tự do. Không có nút đánh dấu hoàn thành thủ công – bài chỉ hoàn thành khi học đủ 8 phần.
 * Trạng thái: "✓ Đã hoàn thành" · "▶ Đang học · phần N/8" (N = phần chưa hoàn thành đầu tiên) · bài chưa học: không nhãn.
 * sequential=false (trang SGK – khu tự do): chỉ hiện dấu ✓ cho bài đã hoàn thành, không hiện nhãn.
 */
export default function LessonItem({ lesson, to, sequential = true }) {
  const { lessonStatus, lessonCursor } = useProgress();
  const status = lessonStatus(lesson.id);
  const label = status === 'done' ? '✓ Đã hoàn thành' : status === 'in-progress' ? `▶ Đang học · phần ${lessonCursor(lesson.id).start + 1}/8` : null;
  return (
    <li className={`lesson-item is-${status}`} data-status={status}>
      <Link to={to || `/kien-thuc/${lesson.id}`} className="lesson-item__link">
        <span className="lesson-item__num" aria-hidden="true">{status === 'done' ? '✓' : lesson.number}</span>
        <span className="lesson-item__body">
          <span className="lesson-item__title">Bài {lesson.number}. {lesson.title}</span>
          <span className="lesson-item__meta">
            Chủ đề {lesson.topicNumber} · SGK trang {lesson.page}–{lesson.endPage}
            {getLessonContentStatus(lesson.id) === 'verified' && <span className="lesson-item__tag"> · 📘 Có bài giảng</span>}
          </span>
          {label && sequential && <span className="lesson-item__status">{label}</span>}
        </span>
      </Link>
    </li>
  );
}
