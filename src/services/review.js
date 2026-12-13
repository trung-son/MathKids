/** Ôn tập: các câu đã làm sai (hàm thuần, dùng ở trang Bài tập và Luyện tập). */
import { stableStringify } from '../domain/sync.js';

/** Câu đã làm SAI trong các bài kiểm tra (mới nhất trước, bỏ trùng) – cho chế độ "Ôn câu sai". */
export function wrongTestQuestions(tests, limit = 20) {
  const seen = new Set();
  const out = [];
  for (const t of tests || []) {
    for (const d of t.details || []) {
      if (d.correct || !d.q) continue;
      const { id: _id, ...rest } = d.q;
      const key = stableStringify(rest);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ ...rest, id: `w${out.length + 1}`, isSample: true });
      if (out.length >= limit) return out;
    }
  }
  return out;
}
