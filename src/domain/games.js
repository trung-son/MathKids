/**
 * KẾT QUẢ TRÒ CHƠI – hàm thuần.
 *
 * Mỗi lượt chơi được lưu thành MỘT bản ghi trong `practiceSessions` với `kind: 'game'` và ID ngẫu nhiên:
 *   { id: 'gm-…', kind: 'game', at, gameId, level, score, stars (0–3), correct, total, durationSec, completed }
 * Vì sao dùng practiceSessions:
 *   – phép gộp nhiều thiết bị đã hợp theo ID (không mất, không đếm trùng), đồng bộ Firestore đã có (practice/{id}),
 *     Security Rules KHÔNG phải đổi; phiên bản cũ của website giữ nguyên bản ghi lạ (chuẩn hoá sao chép nguyên văn);
 *   – thống kê luyện tập (practiceTotals) chỉ đếm kind 'session' / 'v1-aggregate' → không lẫn với trò chơi.
 * Mọi số liệu (màn đã mở, sao cao nhất, điểm cao nhất) được TÍNH LẠI từ các bản ghi – không có bộ đếm riêng.
 */

const isObj = (x) => x != null && typeof x === 'object' && !Array.isArray(x);
const int = (x, min, max, d = min) => (Number.isFinite(x) ? Math.min(max, Math.max(min, Math.round(x))) : d);

/** Bản ghi lượt chơi hợp lệ (đã chuẩn hoá), hoặc null. */
export function normalizeGameSession(s) {
  if (!isObj(s) || s.kind !== 'game' || typeof s.id !== 'string' || typeof s.gameId !== 'string') return null;
  return {
    id: s.id,
    kind: 'game',
    at: Number.isFinite(s.at) ? s.at : 0,
    gameId: s.gameId,
    level: int(s.level, 1, 99, 1),
    score: int(s.score, 0, 1_000_000, 0),
    stars: int(s.stars, 0, 3, 0),
    correct: int(s.correct, 0, 10_000, 0),
    total: int(s.total, 0, 10_000, 0),
    durationSec: int(s.durationSec, 0, 86_400, 0),
    completed: s.completed === true,
  };
}

/** Các lượt chơi trong tiến độ (cũ → mới). */
export function gameSessions(p) {
  return (p?.practiceSessions || []).map(normalizeGameSession).filter(Boolean).sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1));
}

/**
 * Ghi một lượt chơi (ID và thời điểm do lớp trên tạo – StrictMode gọi hàm cập nhật 2 lần vẫn cùng kết quả).
 * Lượt trùng ID → không đổi gì.
 */
export function recordGameSession(p, result, { id, at }) {
  if (!id || (p.practiceSessions || []).some((s) => s.id === id)) return p;
  const rec = normalizeGameSession({ ...result, id, at, kind: 'game' });
  if (!rec) return p;
  return { ...p, practiceSessions: [...(p.practiceSessions || []), rec] };
}

/**
 * Thống kê một trò chơi: số lượt, điểm cao nhất, sao cao nhất theo từng màn, màn cao nhất đã mở.
 * Luật mở màn: màn 1 luôn mở; màn n+1 mở khi màn n đã HOÀN THÀNH với ít nhất 1 sao.
 */
export function gameStats(p, gameId, levelCount = 1) {
  const list = gameSessions(p).filter((s) => s.gameId === gameId);
  const bestStars = {};
  let bestScore = 0;
  for (const s of list) {
    bestScore = Math.max(bestScore, s.score);
    if (s.completed) bestStars[s.level] = Math.max(bestStars[s.level] || 0, s.stars);
  }
  let unlocked = 1;
  while (unlocked < levelCount && (bestStars[unlocked] || 0) >= 1) unlocked += 1;
  const totalStars = Object.values(bestStars).reduce((a, b) => a + b, 0);
  return { plays: list.length, bestScore, bestStars, unlocked, totalStars, lastAt: list.length ? list[list.length - 1].at : null };
}

/** Sao theo tỉ lệ đúng (dùng chung cho mọi trò): ≥ 90% → 3, ≥ 70% → 2, ≥ 50% → 1. */
export function starsFor(correct, total) {
  if (!total) return 0;
  const r = correct / total;
  return r >= 0.9 ? 3 : r >= 0.7 ? 2 : r >= 0.5 ? 1 : 0;
}
