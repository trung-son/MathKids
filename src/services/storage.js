/**
 * Lưu tiến độ học tập vào LocalStorage (giai đoạn chưa có backend).
 * Mọi thao tác đều bọc try/catch: trình duyệt chặn bộ nhớ thì app vẫn chạy (chỉ không lưu được).
 */
export const STORAGE_KEY = 'mathkids:progress:v1';

export const DEFAULT_STATE = {
  version: 1,
  profile: { name: '' },
  settings: { largeText: false, reduceMotion: false },
  completedLessons: {}, // { [lessonId]: timestamp }
  recentLessons: [], // [{ lessonId, at }]
  practice: { sessions: 0, answered: 0, correct: 0, byLesson: {} },
  tests: [], // kết quả kiểm tra, mới nhất ở đầu
  lessonActivity: {}, // { [lessonId]: { seen: { [sectionKey]: true }, answers: { [questionId]: boolean } } }
};

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state: structuredClone(DEFAULT_STATE), error: null };
    const parsed = JSON.parse(raw);
    return {
      state: {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        profile: { ...DEFAULT_STATE.profile, ...parsed.profile },
        settings: { ...DEFAULT_STATE.settings, ...parsed.settings },
        practice: { ...DEFAULT_STATE.practice, ...parsed.practice },
      },
      error: null,
    };
  } catch (e) {
    return { state: structuredClone(DEFAULT_STATE), error: e };
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
