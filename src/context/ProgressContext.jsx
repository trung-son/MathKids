import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_STATE, STORAGE_KEY, loadState, saveState } from '../services/storage.js';
import { LESSONS } from '../data/curriculum.js';

const ProgressContext = createContext(null);

const MAX_RECENT = 8;
const MAX_TESTS = 30;

export function ProgressProvider({ children }) {
  const [{ state, loadError }, setBox] = useState(() => {
    const { state: s, error } = loadState();
    return { state: s, loadError: error };
  });
  const [saveFailed, setSaveFailed] = useState(false);

  const update = useCallback((fn) => {
    setBox((box) => ({ ...box, state: fn(box.state) }));
  }, []);

  // Lưu mỗi khi thay đổi
  useEffect(() => {
    setSaveFailed(!saveState(state));
  }, [state]);

  // Đồng bộ giữa các tab
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) setBox({ state: loadState().state, loadError: null });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Áp dụng cài đặt hiển thị
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('large-text', !!state.settings.largeText);
    root.classList.toggle('reduce-motion', !!state.settings.reduceMotion);
  }, [state.settings]);

  const actions = useMemo(
    () => ({
      toggleLessonComplete(lessonId) {
        update((s) => {
          const completed = { ...s.completedLessons };
          if (completed[lessonId]) delete completed[lessonId];
          else completed[lessonId] = Date.now();
          return { ...s, completedLessons: completed };
        });
      },
      visitLesson(lessonId) {
        update((s) => {
          if (s.recentLessons[0]?.lessonId === lessonId) return s;
          const rest = s.recentLessons.filter((r) => r.lessonId !== lessonId);
          return { ...s, recentLessons: [{ lessonId, at: Date.now() }, ...rest].slice(0, MAX_RECENT) };
        });
      },
      recordPractice(results) {
        // results: [{ lessonId, correct: boolean }]
        update((s) => {
          const byLesson = { ...s.practice.byLesson };
          results.forEach(({ lessonId, correct }) => {
            const cur = byLesson[lessonId] || { answered: 0, correct: 0 };
            byLesson[lessonId] = { answered: cur.answered + 1, correct: cur.correct + (correct ? 1 : 0) };
          });
          return {
            ...s,
            practice: {
              sessions: s.practice.sessions + 1,
              answered: s.practice.answered + results.length,
              correct: s.practice.correct + results.filter((r) => r.correct).length,
              byLesson,
            },
          };
        });
      },
      markSectionSeen(lessonId, key) {
        update((s) => {
          const act = s.lessonActivity[lessonId] || { seen: {}, answers: {} };
          if (act.seen[key]) return s;
          return {
            ...s,
            lessonActivity: { ...s.lessonActivity, [lessonId]: { ...act, seen: { ...act.seen, [key]: true } } },
          };
        });
      },
      recordLessonAnswer(lessonId, questionId, correct) {
        update((s) => {
          const act = s.lessonActivity[lessonId] || { seen: {}, answers: {} };
          return {
            ...s,
            lessonActivity: { ...s.lessonActivity, [lessonId]: { ...act, answers: { ...act.answers, [questionId]: !!correct } } },
          };
        });
      },
      saveTestResult(result) {
        update((s) => ({ ...s, tests: [result, ...s.tests].slice(0, MAX_TESTS) }));
      },
      setProfileName(name) {
        update((s) => ({ ...s, profile: { ...s.profile, name: name.slice(0, 30) } }));
      },
      setSetting(key, value) {
        update((s) => ({ ...s, settings: { ...s.settings, [key]: value } }));
      },
      resetAll() {
        update(() => structuredClone(DEFAULT_STATE));
      },
    }),
    [update],
  );

  const derived = useMemo(() => {
    const completedCount = LESSONS.filter((l) => state.completedLessons[l.id]).length;
    return {
      completedCount,
      totalLessons: LESSONS.length,
      percent: Math.round((completedCount / LESSONS.length) * 100),
      isCompleted: (id) => !!state.completedLessons[id],
    };
  }, [state.completedLessons]);

  const value = useMemo(
    () => ({ state, ...derived, ...actions, loadError, saveFailed }),
    [state, derived, actions, loadError, saveFailed],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress phải dùng bên trong <ProgressProvider>');
  return ctx;
}
