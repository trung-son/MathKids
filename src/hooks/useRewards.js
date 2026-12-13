import { useMemo } from 'react';
import { useProgress } from '../context/ProgressContext.jsx';
import { computeRewards, dayKey } from '../domain/rewards.js';
import { TOPICS } from '../data/curriculum.js';
import { GAMES } from '../games/catalog.js';

const TOPIC_LESSONS = TOPICS.map((t) => ({ id: t.id, lessonIds: t.lessonIds }));

/**
 * XP, cấp độ, huy hiệu, chuỗi ngày, nhiệm vụ của người học hiện tại – TÍNH LẠI từ tiến độ (không lưu riêng).
 * Tính lại khi tiến độ đổi hoặc sang ngày mới.
 */
export function useRewards() {
  const { progress } = useProgress();
  const day = dayKey(Date.now());
  return useMemo(
    () => computeRewards(progress, { now: Date.now(), topics: TOPIC_LESSONS, gameCount: GAMES.length }),
    [progress, day], // eslint-disable-line react-hooks/exhaustive-deps
  );
}
