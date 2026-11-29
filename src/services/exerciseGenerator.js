import { SKILLS, LESSON_SKILLS } from '../data/sample/skills.js';
import { getLesson } from '../data/curriculum.js';
import { createRng, pick, shuffle } from '../utils/random.js';

/** Các bài học có bài tập mẫu. */
export const lessonHasExercises = (lessonId) => (LESSON_SKILLS[lessonId] || []).length > 0;

/** Các dạng bài có thể sinh cho một tập bài học. */
export function availableTypes(lessonIds) {
  const set = new Set();
  lessonIds.forEach((id) => (LESSON_SKILLS[id] || []).forEach((s) => SKILLS[s]?.types.forEach((t) => set.add(t))));
  return set;
}

/**
 * Sinh danh sách câu hỏi MẪU.
 * @param {{lessonIds: string[], types?: string[], count?: number, seed?: number|string}} opts
 */
export function generateQuestions({ lessonIds, types = [], count = 10, seed = Date.now() }) {
  const rng = createRng(seed);
  const typeFilter = types.length ? new Set(types) : null;

  const pool = [];
  lessonIds.forEach((lessonId) => {
    (LESSON_SKILLS[lessonId] || []).forEach((skillId) => {
      const skill = SKILLS[skillId];
      if (!skill) return;
      const allowed = typeFilter ? skill.types.filter((t) => typeFilter.has(t)) : skill.types;
      if (allowed.length) pool.push({ lessonId, skillId, allowed });
    });
  });
  if (!pool.length) return [];

  const questions = [];
  const seen = new Set();
  let order = shuffle(rng, pool);
  let attempts = 0;
  while (questions.length < count && attempts < count * 25) {
    const slot = order[attempts % order.length];
    attempts++;
    if (attempts % order.length === 0) order = shuffle(rng, pool);

    const type = pick(rng, slot.allowed);
    const q = SKILLS[slot.skillId].make(rng, type);
    if (!q) continue;
    const signature = JSON.stringify([q.type, q.prompt, q.tokens, q.a, q.b, q.items, q.numbers, q.visual]);
    if (seen.has(signature)) continue;
    seen.add(signature);

    const lesson = getLesson(slot.lessonId);
    questions.push({
      ...q,
      id: `q${questions.length + 1}`,
      lessonId: slot.lessonId,
      topicId: lesson?.topicId,
      skillId: slot.skillId,
      isSample: true,
    });
  }
  return questions;
}

/* -------------------------- chấm điểm -------------------------- */

const clean = (v) => String(v ?? '').replace(/\s+/g, '').replace(/\./g, '').toLowerCase();

/** Câu trả lời đã "đủ" để nộp chưa (để bật nút Kiểm tra). */
export function isAnswered(q, response) {
  if (response == null) return false;
  switch (q.type) {
    case 'match':
      return q.items.every((_, i) => response[i] != null);
    case 'order':
      return Array.isArray(response) && response.length === q.numbers.length;
    default:
      return clean(response) !== '';
  }
}

export function checkAnswer(q, response) {
  if (!isAnswered(q, response)) return false;
  switch (q.type) {
    case 'match':
      return q.items.every((item, i) => response[i] === item.right);
    case 'order':
      return response.every((n, i) => clean(n) === clean(q.answer[i]));
    default:
      return clean(response) === clean(q.answer);
  }
}

/** Văn bản đáp án đúng để hiển thị lại. */
export function answerText(q) {
  switch (q.type) {
    case 'match':
      return q.items.map((i) => `${i.left} → ${i.right}`).join('; ');
    case 'order':
      return q.answer.join(', ');
    case 'word':
      return `${q.answer}${q.unit ? ` ${q.unit}` : ''}`;
    default:
      return q.answer;
  }
}

/** Văn bản câu trả lời của học sinh. */
export function responseText(q, response) {
  if (!isAnswered(q, response)) return '(chưa trả lời)';
  switch (q.type) {
    case 'match':
      return q.items.map((i, idx) => `${i.left} → ${response[idx]}`).join('; ');
    case 'order':
      return response.join(', ');
    default:
      return String(response);
  }
}
