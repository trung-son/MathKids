import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { STORAGE_KEY, createLocalAdapter } from '../services/storage.js';
import { LESSON_SPECS, LESSON_ORDER, ADDED_QUESTION_IDS } from '../services/lessonSpecs.js';
import { toLegacyView } from '../domain/progressModel.js';
import * as act from '../domain/legacyActions.js';
import * as seq from '../domain/sequence.js';
import { reconcileAll, lessonStatus as statusOf, lessonCursor, resumeLessonId } from '../domain/progression.js';
import { lessonSectionView } from '../domain/sectionProgress.js';

/**
 * Tiến độ học tập.
 * GĐ 2: dữ liệu bên trong là v2 (LocalAdapter); giao diện nhận `state` dạng v1 (toLegacyView).
 * GĐ 3: ghi nhận hoàn thành 8 phần.
 * GĐ 4 (đã điều chỉnh): 75 bài học tự do; trong bài học lần lượt 8 phần – mọi ghi nhận đi qua các hàm của
 *       domain/sequence.js (phần chưa mở → không ghi). Sau mỗi thay đổi và khi tải dữ liệu: reconcileAll
 *       (đủ 8 phần → hoàn thành bài). Không còn hành động đánh dấu hoàn thành thủ công.
 *       Không lưu "phần hiện tại": suy ra bằng lessonCursor (phần chưa hoàn thành đầu tiên).
 * ID lượt thử và thời điểm được tạo NGOÀI hàm cập nhật (StrictMode có thể gọi hàm cập nhật hai lần).
 */
const ProgressContext = createContext(null);

const adapter = createLocalAdapter({ specs: LESSON_SPECS, addedIds: ADDED_QUESTION_IDS });
const settle = (p, now) => reconcileAll(p, LESSON_SPECS, LESSON_ORDER, now);
const specOf = (id) => LESSON_SPECS.get(id);

export function ProgressProvider({ children }) {
  const [box, setBox] = useState(() => {
    const r = adapter.load();
    return { progress: r.progress, loadError: r.error, readOnly: r.readOnly, status: r.status };
  });
  const [saveFailed, setSaveFailed] = useState(box.readOnly || box.status === 'save-failed');
  const firstRender = useRef(true);

  const update = useCallback((fn) => {
    setBox((b) => {
      const next = fn(b.progress);
      return next === b.progress ? b : { ...b, progress: next };
    });
  }, []);

  // Lưu mỗi khi thay đổi (bỏ lần đầu: vừa đọc/chuyển đổi xong). Chế độ chỉ đọc (sao lưu v1 thất bại) → không lưu.
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    if (box.readOnly) { setSaveFailed(true); return; }
    setSaveFailed(!adapter.save(box.progress));
  }, [box.progress, box.readOnly]);

  // Đối chiếu sau khi tải dữ liệu (vd. bài đã đủ 8 phần nhưng chưa ghi hoàn thành). Không đổi gì → không ghi.
  useEffect(() => {
    const now = Date.now();
    update((p) => settle(p, now));
  }, [update]);

  // Đồng bộ giữa các tab
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY && e.newValue != null) {
        const r = adapter.load();
        const now = Date.now();
        setBox((b) => ({ ...b, progress: settle(r.progress, now), loadError: null }));
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const state = useMemo(() => toLegacyView(box.progress), [box.progress]);

  // Áp dụng cài đặt hiển thị
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('large-text', !!state.settings.largeText);
    root.classList.toggle('reduce-motion', !!state.settings.reduceMotion);
  }, [state.settings.largeText, state.settings.reduceMotion]);

  const actions = useMemo(
    () => ({
      visitLesson(lessonId) {
        const now = Date.now();
        update((p) => act.visitLesson(p, lessonId, now));
      },
      /** Mở bài: đối chiếu dữ liệu cũ (vd. câu trả lời v1) theo đúng thứ tự phần. */
      reconcileLesson() {
        const now = Date.now();
        update((p) => settle(p, now));
      },
      recordPractice(results) {
        // results: [{ lessonId, correct: boolean }] – khu Luyện tập tự do, không liên quan khóa bài
        const meta = { id: `ps-${adapter.newId()}`, at: Date.now() };
        update((p) => act.recordPracticeSession(p, results, meta));
      },
      recordLessonAnswer(lessonId, questionId, correct) {
        const attempt = { id: `a-${adapter.newId()}`, correct: !!correct, at: Date.now() };
        update((p) => {
          const spec = specOf(lessonId);
          return spec ? settle(seq.recordAttempt(p, lessonId, questionId, attempt, spec, LESSON_ORDER).progress, attempt.at) : p;
        });
      },
      confirmSection(lessonId, key) {
        const now = Date.now();
        update((p) => {
          const spec = specOf(lessonId);
          return spec ? settle(seq.confirmSection(p, lessonId, key, spec, LESSON_ORDER, now).progress, now) : p;
        });
      },
      markDiscoveryStepSeen(lessonId, stepIndex) {
        const now = Date.now();
        update((p) => {
          const spec = specOf(lessonId);
          return spec ? seq.markDiscoveryStepSeen(p, lessonId, stepIndex, spec, LESSON_ORDER, now).progress : p;
        });
      },
      markExampleDone(lessonId, exampleIndex) {
        const now = Date.now();
        update((p) => {
          const spec = specOf(lessonId);
          return spec ? settle(seq.markExampleDone(p, lessonId, exampleIndex, spec, LESSON_ORDER, now).progress, now) : p;
        });
      },
      markTextbookOpened(lessonId) {
        const now = Date.now();
        update((p) => {
          const spec = specOf(lessonId);
          return spec ? seq.markTextbookOpened(p, lessonId, spec, LESSON_ORDER, now).progress : p;
        });
      },
      saveTestResult(result) {
        update((p) => act.saveTestResult(p, result));
      },
      setProfileName(name) {
        const now = Date.now();
        update((p) => act.setNickname(p, name, now));
      },
      setSetting(key, value) {
        const now = Date.now();
        update((p) => act.setSetting(p, key, value, now));
      },
      resetAll() {
        update(() => act.resetProgress());
      },
    }),
    [update],
  );

  const progress = box.progress;
  const derived = useMemo(() => {
    const completedCount = LESSON_ORDER.filter((id) => progress.lessons[id]?.completedAt).length;
    return {
      completedCount,
      totalLessons: LESSON_ORDER.length,
      percent: Math.round((completedCount / LESSON_ORDER.length) * 100),
      isCompleted: (id) => !!progress.lessons[id]?.completedAt,
      lessonStatus: (id) => statusOf(progress, id),
      lessonCursor: (id) => lessonCursor(progress, id),
      resumeLessonId: resumeLessonId(progress, LESSON_ORDER),
      sectionStates: (id) => seq.sectionStates(progress, id),
      lessonSections: (id) => lessonSectionView(progress.lessons[id], specOf(id)),
    };
  }, [progress]);

  const value = useMemo(
    () => ({ state, ...derived, ...actions, loadError: box.loadError, saveFailed }),
    [state, derived, actions, box.loadError, saveFailed],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress phải dùng bên trong <ProgressProvider>');
  return ctx;
}
