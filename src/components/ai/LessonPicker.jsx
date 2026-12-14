import { TOPICS, getLesson } from '../../data/curriculum.js';

/** Chọn một bài trong 75 bài (nhóm theo 14 chủ đề). */
export default function LessonPicker({ id, value, onChange, label = 'Chọn bài học' }) {
  return (
    <div className="field ai-lesson-picker">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="select" value={value} onChange={(e) => onChange(e.target.value)}>
        {TOPICS.map((t) => (
          <optgroup key={t.id} label={`Chủ đề ${t.number}: ${t.title}`}>
            {t.lessonIds.map((lid) => {
              const l = getLesson(lid);
              return l ? <option key={lid} value={lid}>Bài {l.number}. {l.title}</option> : null;
            })}
          </optgroup>
        ))}
      </select>
    </div>
  );
}
