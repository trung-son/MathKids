/**
 * MÔ HÌNH TIẾN ĐỘ v2 – hàm thuần, không phụ thuộc React, LocalStorage hay Firebase.
 * (GĐ 1: chưa được website sử dụng; GĐ 2 mới nối vào ProgressContext.)
 *
 * Cấu trúc v2:
 * {
 *   schemaVersion: 2, migratedFrom: 'v1' | null, migratedAt: number | null,
 *   profile:  { nickname, updatedAt },
 *   settings: { largeText, reduceMotion, updatedAt },
 *   recentLessons: [{ lessonId, at }],
 *   lessons: { [lessonId]: LessonRecord },
 *   practiceSessions: [ { id, kind: 'session', at, items: [{ lessonId, correct }] }
 *                     | { id, kind: 'v1-aggregate', at, sessions, answered, correct, byLesson } ],
 *   tests: [ …bản ghi bài kiểm tra, giữ nguyên cấu trúc v1 (kể cả details)… ],
 *   orphans: { lessons, answers, seen } | null   // dữ liệu v1 không còn khớp nội dung: giữ lại, không bỏ
 * }
 * LessonRecord:
 * {
 *   seen: { [sectionKey]: at },                 // dấu "đã cuộn tới" (hiển thị) – KHÔNG phải hoàn thành phần
 *   sections: { [sectionKey]: { doneAt } },     // hoàn thành phần theo luật học tuần tự
 *   discoverySeen: [stepIndex], examplesDone: [exampleIndex], textbookOpenedAt,
 *   answers: { [questionId]: { attempts: { [attemptId]: { correct, at, source? } } } },
 *   completedAt, source: 'v2' | 'v1-marked' | 'v1-proven' | null,
 *   access: 'v1-legacy' | null,                 // quyền truy cập di sản: chỉ mở chính bài này
 *   markedAt,                                   // "đã đánh dấu" theo nghĩa v1 (nút Đánh dấu đã học) – giao diện
 *                                               // GĐ 2–3 hiển thị theo trường này để không đổi giao diện; GĐ 4 bỏ nút
 *   updatedAt
 * }
 * Mỗi lượt thử là một bản ghi có ID riêng → gộp nhiều thiết bị bằng hợp theo ID, không mất lượt nào.
 */

export const SCHEMA_VERSION = 2;

/** 8 phần của bài học – cùng thứ tự với LESSON_SECTIONS trong data/lessonContent.js (có kiểm thử đối chiếu). */
export const SECTION_KEYS = ['objectives', 'warmUp', 'discovery', 'theory', 'examples', 'practice', 'application', 'textbook'];

export const COMPLETION_SOURCES = ['v2', 'v1-marked', 'v1-proven'];
export const LEGACY_ACCESS = 'v1-legacy';

const isObj = (x) => x != null && typeof x === 'object' && !Array.isArray(x);
const isTime = (x) => typeof x === 'number' && Number.isFinite(x) && x >= 0;

export function createEmptyProgress() {
  return {
    schemaVersion: SCHEMA_VERSION,
    migratedFrom: null,
    migratedAt: null,
    profile: { nickname: '', updatedAt: 0 },
    settings: { largeText: false, reduceMotion: false, updatedAt: 0 },
    recentLessons: [],
    lessons: {},
    practiceSessions: [],
    tests: [],
    orphans: null,
  };
}

export function createEmptyLesson() {
  return {
    seen: {},
    sections: {},
    discoverySeen: [],
    examplesDone: [],
    textbookOpenedAt: null,
    answers: {},
    completedAt: null,
    source: null,
    access: null,
    markedAt: null,
    updatedAt: 0,
  };
}

/** Chuẩn hoá một LessonRecord bất kỳ (dữ liệu hỏng → bỏ phần hỏng, không ném lỗi). */
export function normalizeLesson(raw) {
  const L = createEmptyLesson();
  if (!isObj(raw)) return L;
  if (isObj(raw.seen)) for (const k of SECTION_KEYS) if (isTime(raw.seen[k])) L.seen[k] = raw.seen[k];
  if (isObj(raw.sections)) {
    for (const k of SECTION_KEYS) if (isObj(raw.sections[k]) && isTime(raw.sections[k].doneAt)) L.sections[k] = { doneAt: raw.sections[k].doneAt };
  }
  const idxList = (a) => (Array.isArray(a) ? [...new Set(a.filter((i) => Number.isInteger(i) && i >= 0))].sort((x, y) => x - y) : []);
  L.discoverySeen = idxList(raw.discoverySeen);
  L.examplesDone = idxList(raw.examplesDone);
  L.textbookOpenedAt = isTime(raw.textbookOpenedAt) ? raw.textbookOpenedAt : null;
  if (isObj(raw.answers)) {
    for (const [qid, entry] of Object.entries(raw.answers)) {
      if (!isObj(entry) || !isObj(entry.attempts)) continue;
      const attempts = {};
      for (const [aid, at] of Object.entries(entry.attempts)) {
        if (isObj(at) && typeof at.correct === 'boolean' && isTime(at.at)) attempts[aid] = at.source ? { correct: at.correct, at: at.at, source: String(at.source) } : { correct: at.correct, at: at.at };
      }
      if (Object.keys(attempts).length) L.answers[qid] = { attempts };
    }
  }
  L.completedAt = isTime(raw.completedAt) ? raw.completedAt : null;
  L.source = L.completedAt != null && COMPLETION_SOURCES.includes(raw.source) ? raw.source : L.completedAt != null ? 'v2' : null;
  L.access = raw.access === LEGACY_ACCESS ? LEGACY_ACCESS : null;
  L.markedAt = isTime(raw.markedAt) ? raw.markedAt : null;
  L.updatedAt = isTime(raw.updatedAt) ? raw.updatedAt : 0;
  return L;
}

/** Chuẩn hoá cả bản tiến độ v2 (đọc từ LocalStorage/Cloud) – không ném lỗi với dữ liệu hỏng. */
export function normalizeProgress(raw) {
  const p = createEmptyProgress();
  if (!isObj(raw)) return p;
  p.migratedFrom = raw.migratedFrom === 'v1' ? 'v1' : null;
  p.migratedAt = isTime(raw.migratedAt) ? raw.migratedAt : null;
  if (isObj(raw.profile)) {
    p.profile.nickname = typeof raw.profile.nickname === 'string' ? raw.profile.nickname.slice(0, 30) : '';
    p.profile.updatedAt = isTime(raw.profile.updatedAt) ? raw.profile.updatedAt : 0;
  }
  if (isObj(raw.settings)) {
    p.settings.largeText = raw.settings.largeText === true;
    p.settings.reduceMotion = raw.settings.reduceMotion === true;
    p.settings.updatedAt = isTime(raw.settings.updatedAt) ? raw.settings.updatedAt : 0;
  }
  if (Array.isArray(raw.recentLessons)) p.recentLessons = raw.recentLessons.filter((r) => isObj(r) && typeof r.lessonId === 'string' && isTime(r.at)).map((r) => ({ lessonId: r.lessonId, at: r.at }));
  if (isObj(raw.lessons)) for (const [id, L] of Object.entries(raw.lessons)) p.lessons[id] = normalizeLesson(L);
  if (Array.isArray(raw.practiceSessions)) p.practiceSessions = raw.practiceSessions.filter((s) => isObj(s) && typeof s.id === 'string').map((s) => structuredClone(s));
  if (Array.isArray(raw.tests)) p.tests = raw.tests.filter((t) => isObj(t) && typeof t.id === 'string').map((t) => structuredClone(t));
  if (isObj(raw.orphans)) p.orphans = structuredClone(raw.orphans);
  return p;
}

/* ---------------- Câu trả lời ---------------- */

/** Thứ tự tổng của các lượt thử: theo thời điểm, cùng thời điểm thì theo ID (để kết quả không phụ thuộc thứ tự gộp). */
const attemptOrder = ([idA, a], [idB, b]) => a.at - b.at || (idA < idB ? -1 : idA > idB ? 1 : 0);

/** Tóm tắt một câu: đã thử chưa, số lượt, từng đúng chưa, lần gần nhất đúng/sai. */
export function summarizeAnswer(entry) {
  const list = entry && isObj(entry.attempts) ? Object.entries(entry.attempts).sort(attemptOrder) : [];
  if (!list.length) return { attempted: false, count: 0, bestCorrect: false, lastCorrect: null, lastAt: null };
  const [, last] = list[list.length - 1];
  return { attempted: true, count: list.length, bestCorrect: list.some(([, a]) => a.correct), lastCorrect: last.correct, lastAt: last.at };
}

export const isAttempted = (L, qid) => summarizeAnswer(L?.answers?.[qid]).attempted;

/* ---------------- Số liệu dẫn xuất ---------------- */

export const isLessonCompleted = (p, lessonId) => !!p?.lessons?.[lessonId]?.completedAt;

export function completedLessonIds(p, order) {
  return order.filter((id) => isLessonCompleted(p, id));
}

/** Tổng hợp luyện tập (cộng bản ghi v1-aggregate và các lượt mới) – cùng dạng với state.practice của v1. */
export function practiceTotals(p) {
  const t = { sessions: 0, answered: 0, correct: 0, byLesson: {} };
  const add = (lessonId, answered, correct) => {
    const cur = t.byLesson[lessonId] || { answered: 0, correct: 0 };
    t.byLesson[lessonId] = { answered: cur.answered + answered, correct: cur.correct + correct };
  };
  for (const s of p.practiceSessions || []) {
    if (s.kind === 'v1-aggregate') {
      t.sessions += s.sessions || 0;
      t.answered += s.answered || 0;
      t.correct += s.correct || 0;
      for (const [lid, v] of Object.entries(s.byLesson || {})) add(lid, v.answered || 0, v.correct || 0);
    } else if (s.kind === 'session') {
      t.sessions += 1;
      for (const it of s.items || []) {
        t.answered += 1;
        if (it.correct) t.correct += 1;
        add(it.lessonId, 1, it.correct ? 1 : 0);
      }
    }
  }
  return t;
}

/**
 * Hình dạng giống state v1 (giao diện, huy hiệu, hồ sơ dùng chung một dạng dữ liệu).
 * – GĐ 4: completedLessons lấy từ completedAt (hoàn thành thật: v2, v1-marked, v1-proven). Bài loại A giữ đúng
 *   thời điểm v1; bài loại B dùng thời điểm chuyển đổi. markedAt (nút đánh dấu của GĐ 2–3, đã gỡ) vẫn được giữ
 *   trong dữ liệu nhưng KHÔNG còn quyết định hoàn thành. (GĐ 2–3: completedLessons lấy từ markedAt.)
 * – lessonActivity.answers lấy kết quả lần thử gần nhất – đúng như v1 đang hiển thị.
 */
export function toLegacyView(p) {
  const completedLessons = {};
  const lessonActivity = {};
  for (const [id, L] of Object.entries(p.lessons || {})) {
    if (L.completedAt != null) completedLessons[id] = L.completedAt;
    const seen = {};
    for (const k of Object.keys(L.seen || {})) seen[k] = true;
    const answers = {};
    for (const qid of Object.keys(L.answers || {})) {
      const s = summarizeAnswer(L.answers[qid]);
      if (s.attempted) answers[qid] = s.lastCorrect;
    }
    if (Object.keys(seen).length || Object.keys(answers).length) lessonActivity[id] = { seen, answers };
  }
  return {
    version: 1,
    profile: { name: p.profile?.nickname || '' },
    settings: { largeText: !!p.settings?.largeText, reduceMotion: !!p.settings?.reduceMotion },
    completedLessons,
    recentLessons: (p.recentLessons || []).map((r) => ({ ...r })),
    practice: practiceTotals(p),
    tests: (p.tests || []).map((t) => structuredClone(t)),
    lessonActivity,
  };
}
