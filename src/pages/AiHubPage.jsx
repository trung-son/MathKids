import { useId, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader.jsx';
import AiChat from '../components/ai/AiChat.jsx';
import AiInsightsPanel from '../components/ai/AiInsightsPanel.jsx';
import AiExerciseLab from '../components/ai/AiExerciseLab.jsx';
import LessonPicker from '../components/ai/LessonPicker.jsx';
import SgkModal from '../components/sgk/SgkModal.jsx';
import { AI_DISCLAIMER, AI_USER_DAILY_LIMIT } from '../components/ai/aiConstants.js';
import { useAi } from '../context/AiContext.jsx';
import { useProgress } from '../context/ProgressContext.jsx';
import { getLesson } from '../data/curriculum.js';
import { sgkLessonPath } from '../data/sgk.js';
import { LESSON_ORDER } from '../services/lessonSpecs.js';
import { resumeLessonId } from '../domain/progression.js';
import { buildLessonRequest, buildTextbookRequest, lessonLabel, textbookInfo } from '../domain/ai/payloads.js';

/**
 * TRANG "TRỢ LÝ AI MATHKIDS" (/tro-ly-ai?tab=…&bai=…) – 6 mục.
 *  Hỏi AI · Giải bài tập · Tạo bài tập · Phân tích học tập · Hỏi về bài học · Hỗ trợ SGK.
 *  (Hỏi bằng ảnh: CHƯA có ở bản đầu tiên.)
 *  – Khách xem được trang (giới thiệu, phân tích tính bằng code, tạo bài tập bằng code); phần hỏi AI hiện lời mời đăng nhập.
 *  – Hội thoại chỉ nằm trong bộ nhớ của trang (AiContext) – không lưu lên mạng hay vào máy.
 *  – Nội dung gửi cho AI ở mục Bài học / SGK chỉ là phần MathKids tự viết (mục tiêu, khám phá, ghi nhớ, ví dụ) và
 *    số trang / tên mục của SGK – không gửi file PDF hay nội dung trang sách.
 */
const TABS = [
  { id: 'hoi-ai', icon: '💬', label: 'Hỏi AI', desc: 'Hỏi bất cứ điều gì về Toán lớp 2.' },
  { id: 'giai-bai', icon: '🧩', label: 'Giải bài tập', desc: 'Gõ đề bài, trợ lý gợi ý từng bước nhỏ.' },
  { id: 'tao-bai', icon: '🎲', label: 'Tạo bài tập', desc: 'Bài luyện thêm theo chủ đề và mức độ.' },
  { id: 'phan-tich', icon: '📊', label: 'Phân tích học tập', desc: 'Xem em làm tốt và cần ôn chủ đề nào.' },
  { id: 'bai-hoc', icon: '📚', label: 'Hỏi về bài học', desc: 'Hỏi về một bài trong 75 bài.' },
  { id: 'sgk', icon: '📖', label: 'Hỗ trợ SGK', desc: 'Tìm trang, mục trong sách giáo khoa.' },
];
const TAB_IDS = TABS.map((t) => t.id);

const TUTOR_SUGGEST = ['Vì sao 9 + 6 = 15?', 'Làm sao để nhớ bảng nhân 2?', 'Số liền sau của 99 là số nào?', '1 giờ có bao nhiêu phút?'];
const SOLVE_SUGGEST = [
  'Lan có 15 quả táo, Lan cho bạn 7 quả. Hỏi Lan còn lại bao nhiêu quả táo?',
  'Mỗi túi có 5 cái kẹo. Hỏi 4 túi có bao nhiêu cái kẹo?',
  'Tính: 47 + 25',
];
const LESSON_SUGGEST = ['Bài này học gì?', 'Em chưa hiểu phần Ghi nhớ.', 'Cho em thêm một ví dụ dễ hơn.'];
const SGK_SUGGEST = ['Bài này ở trang nào trong sách?', 'Em nên đọc mục nào trước?', 'Trong sách có những phần nào của bài này?'];

function AboutAi({ open }) {
  return (
    <details className="card ai-about" open={open}>
      <summary>ℹ️ Trợ lý AI hoạt động thế nào?</summary>
      <ul className="small">
        <li>Trợ lý là một gia sư máy (trí tuệ nhân tạo): gợi ý từng bước nhỏ, giải thích bằng lời dễ hiểu cho học sinh lớp 2.</li>
        <li>Cần đăng nhập tài khoản MathKids; mỗi tài khoản có tối đa {AI_USER_DAILY_LIMIT} lượt hỏi mỗi ngày. Khi hết lượt miễn phí của cả trang trong ngày, trợ lý tạm nghỉ tới hôm sau.</li>
        <li>Không hỏi và không cần thông tin cá nhân. Email, số điện thoại lỡ gõ vào sẽ được che trước khi gửi.</li>
        <li>Cuộc trò chuyện không được lưu: tải lại trang, đăng xuất hay đổi tài khoản là xoá hết.</li>
        <li>{AI_DISCLAIMER}</li>
      </ul>
    </details>
  );
}

function Tabs({ tab, onSelect }) {
  const refs = useRef({});
  const onKeyDown = (e) => {
    // Tính từ mục đang có tiêu điểm (không dùng `tab` của lần vẽ trước – bấm phím liên tiếp nhanh hơn React vẽ lại vẫn đúng)
    const focused = e.target.closest?.('[role="tab"]')?.dataset.tab;
    const i = TAB_IDS.indexOf(TAB_IDS.includes(focused) ? focused : tab);
    let next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = TAB_IDS[(i + 1) % TAB_IDS.length];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = TAB_IDS[(i - 1 + TAB_IDS.length) % TAB_IDS.length];
    else if (e.key === 'Home') next = TAB_IDS[0];
    else if (e.key === 'End') next = TAB_IDS[TAB_IDS.length - 1];
    if (!next) return;
    e.preventDefault();
    onSelect(next);
    refs.current[next]?.focus();
  };
  return (
    <div className="ai-tabs" role="tablist" aria-label="Các mục của Trợ lý AI" onKeyDown={onKeyDown}>
      {TABS.map((t) => (
        <button
          key={t.id}
          ref={(el) => { refs.current[t.id] = el; }}
          type="button"
          role="tab"
          id={`ai-tab-${t.id}`}
          data-tab={t.id}
          aria-selected={tab === t.id}
          aria-controls={`ai-panel-${t.id}`}
          tabIndex={tab === t.id ? 0 : -1}
          className="ai-tab"
          onClick={() => onSelect(t.id)}
        >
          <span className="ai-tab__icon" aria-hidden="true">{t.icon}</span>
          <span className="ai-tab__label">{t.label}</span>
        </button>
      ))}
    </div>
  );
}

function SolvePanel() {
  const [reveal, setReveal] = useState(false);
  return (
    <AiChat
      threadId="giai-bai"
      mode="solve"
      buildRequest={(q) => ({ mode: 'solve', message: q, context: { reveal } })}
      label="Đề bài em cần giúp"
      placeholder="Gõ hoặc dán đề bài vào đây…"
      suggestions={SOLVE_SUGGEST}
      emptyTitle="Gõ đề bài em đang làm"
      emptyText="Trợ lý sẽ gợi ý từng bước để em tự tìm ra đáp số."
    >
      <label className="ai-check ai-reveal">
        <input type="checkbox" checked={reveal} onChange={(e) => setReveal(e.target.checked)} />
        Em đã tự làm rồi – cho em xem lời giải đầy đủ để so sánh
      </label>
    </AiChat>
  );
}

function LessonPanel({ lessonId, onLesson }) {
  const pickerId = useId();
  const lesson = getLesson(lessonId);
  return (
    <AiChat
      key={lessonId}
      threadId={`bai-hoc:${lessonId}`}
      mode="lesson"
      buildRequest={(q) => buildLessonRequest(lessonId, q)}
      label={`Câu hỏi về ${lessonLabel(lessonId)}`}
      placeholder="Em chưa hiểu chỗ nào trong bài?"
      suggestions={LESSON_SUGGEST}
      emptyTitle={lessonLabel(lessonId)}
      emptyText="Trợ lý trả lời dựa trên bài giảng của MathKids cho bài này."
    >
      <div className="ai-context-bar">
        <LessonPicker id={pickerId} value={lessonId} onChange={onLesson} />
        {lesson && <Link to={`/kien-thuc/${lesson.id}`} className="btn btn--ghost btn--sm">📘 Mở bài học</Link>}
      </div>
    </AiChat>
  );
}

function TextbookPanel({ lessonId, onLesson }) {
  const pickerId = useId();
  const lesson = getLesson(lessonId);
  const info = textbookInfo(lessonId);
  const [modal, setModal] = useState(null);
  const open = (page) => (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // mở tab mới
    e.preventDefault();
    setModal({ page });
  };
  return (
    <>
      <AiChat
        key={lessonId}
        threadId={`sgk:${lessonId}`}
        mode="textbook"
        buildRequest={(q) => buildTextbookRequest(lessonId, q)}
        label={`Câu hỏi về SGK của ${lessonLabel(lessonId)}`}
        placeholder="Em muốn tìm gì trong sách?"
        suggestions={SGK_SUGGEST}
        emptyTitle={info ? `${info.book} · ${info.pages}` : 'Sách giáo khoa'}
        emptyText="Trợ lý chỉ biết số trang và tên các mục của bài – em mở sách để đọc nhé."
      >
        <div className="ai-context-bar">
          <LessonPicker id={pickerId} value={lessonId} onChange={onLesson} />
          {lesson && (
            <Link to={sgkLessonPath(lesson.id)} className="btn btn--ghost btn--sm" onClick={open(lesson.page)}>📖 Mở SGK trang {lesson.page}</Link>
          )}
        </div>
        {info?.focus.length > 0 && (
          <ul className="ai-sgk-focus small">
            {info.focus.map((f) => (
              <li key={f.page}>
                <Link to={sgkLessonPath(lessonId, f.page)} onClick={open(f.page)}><strong>Trang {f.page}</strong> · {f.label}</Link>
              </li>
            ))}
          </ul>
        )}
      </AiChat>
      {modal && lesson && <SgkModal lesson={lesson} initialPage={modal.page} onClose={() => setModal(null)} />}
    </>
  );
}

export default function AiHubPage() {
  const ai = useAi();
  const { progress } = useProgress();
  const [params, setParams] = useSearchParams();
  const tab = TAB_IDS.includes(params.get('tab')) ? params.get('tab') : TAB_IDS[0];
  const bai = params.get('bai');
  const lessonId = getLesson(bai) ? bai : resumeLessonId(progress, LESSON_ORDER) || LESSON_ORDER[0];
  const current = TABS.find((t) => t.id === tab);

  const update = (next) => {
    const p = new URLSearchParams(params);
    Object.entries(next).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    setParams(p, { replace: true });
  };
  const usesLesson = tab === 'bai-hoc' || tab === 'sgk';

  return (
    <div className="stack ai-hub">
      <PageHeader icon="🤖" color="purple" title="Trợ lý AI MathKids" subtitle="Gia sư Toán lớp 2 – gợi ý từng bước nhỏ, giải thích dễ hiểu.">
        <span className="badge badge--explore">🤖 AI – để tham khảo</span>
      </PageHeader>

      <AboutAi open={!ai.available} />

      <Tabs tab={tab} onSelect={(id) => update({ tab: id, bai: id === 'bai-hoc' || id === 'sgk' ? lessonId : null })} />

      <section id={`ai-panel-${tab}`} role="tabpanel" aria-labelledby={`ai-tab-${tab}`} className="ai-panel">
        <p className="ai-panel__desc muted small">{current.desc}</p>
        {tab === 'hoi-ai' && (
          <AiChat
            threadId="hoi-ai"
            mode="tutor"
            label="Câu hỏi về Toán của em"
            suggestions={TUTOR_SUGGEST}
            emptyTitle="Chào em! Mình là Trợ lý Toán MathKids."
            emptyText="Em hỏi mình về phép tính, bài toán, cách học… nhé."
          />
        )}
        {tab === 'giai-bai' && <SolvePanel />}
        {tab === 'tao-bai' && <AiExerciseLab />}
        {tab === 'phan-tich' && <AiInsightsPanel />}
        {usesLesson && tab === 'bai-hoc' && <LessonPanel lessonId={lessonId} onLesson={(id) => update({ bai: id })} />}
        {usesLesson && tab === 'sgk' && <TextbookPanel lessonId={lessonId} onLesson={(id) => update({ bai: id })} />}
      </section>
    </div>
  );
}
