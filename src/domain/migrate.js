/**
 * CHUYỂN ĐỔI TIẾN ĐỘ v1 → v2 – hàm thuần (GĐ 1: chưa được website sử dụng).
 *
 * v1 (khoá mathkids:progress:v1):
 *   { version: 1, profile: { name }, settings, completedLessons: { [id]: timestamp }, recentLessons,
 *     practice: { sessions, answered, correct, byLesson }, tests: [...],
 *     lessonActivity: { [id]: { seen: { [sectionKey]: true }, answers: { [qid]: boolean } } } }
 *
 * Phân loại mỗi bài (chỉ dựa trên dữ liệu v1, không suy đoán):
 *   A – completedLessons[id] có giá trị            → hoàn thành, source 'v1-marked' (giữ trạng thái chính thức của v1)
 *   B – chưa đánh dấu, nhưng ĐỦ 8 khoá seen VÀ mọi câu có từ trước (không thuộc questionUpdates) đều có trong answers
 *                                                   → hoàn thành, source 'v1-proven'
 *   C – có ít nhất một bằng chứng: ≥ 1 seen, ≥ 1 answer, hoặc có trong recentLessons (v1 ghi khi mở trang bài)
 *       nhưng chưa đủ A/B                            → KHÔNG hoàn thành; giữ quyền di sản
 *   D – không có bằng chứng nào ở trên              → học tuần tự bình thường
 *   (recentLessons chỉ giữ 8 bài gần nhất: vắng mặt trong danh sách KHÔNG có nghĩa là chưa từng mở.)
 * A/B/C đều có access: 'v1-legacy' (bài từng mở trong v1 không bị khóa lại).
 * A còn có markedAt = thời điểm v1 (giữ "đã đánh dấu" để giao diện GĐ 2–3 không đổi).
 * Không tạo doneAt giả cho từng phần. "seen" của v1 giữ lại ở L.seen (chỉ để hiển thị), không tính là hoàn thành phần.
 * Câu trả lời v1 → một lượt thử có ID `v1:<sourceId>` (đúng hay sai đều là "đã thử").
 * Dữ liệu không khớp nội dung hiện tại → orphans (giữ lại, không bỏ).
 */
import { SECTION_KEYS, LEGACY_ACCESS, createEmptyProgress, createEmptyLesson } from './progressModel.js';

const isObj = (x) => x != null && typeof x === 'object' && !Array.isArray(x);
const isTime = (x) => typeof x === 'number' && Number.isFinite(x) && x >= 0;
const num = (x) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : 0);

/** Đọc chuỗi/đối tượng v1. Không ném lỗi. */
export function parseV1(raw) {
  if (raw == null) return { ok: false, reason: 'missing', data: null };
  let data = raw;
  if (typeof raw === 'string') {
    try { data = JSON.parse(raw); } catch { return { ok: false, reason: 'not-json', data: null }; }
  }
  if (!isObj(data)) return { ok: false, reason: 'not-object', data: null };
  return { ok: true, reason: null, data };
}

/** Bài có trong recentLessons hợp lệ của v1 (đúng dạng { lessonId: chuỗi, at: thời điểm }) và còn trong nội dung hiện tại. */
export function recentLessonIds(v1, specs) {
  if (!Array.isArray(v1?.recentLessons)) return new Set();
  return new Set(v1.recentLessons.filter((r) => isObj(r) && typeof r.lessonId === 'string' && isTime(r.at) && specs.has(r.lessonId)).map((r) => r.lessonId));
}

/**
 * Phân loại một bài v1: 'A' | 'B' | 'C' | 'D'.
 * inRecent: bài có trong recentLessons (v1 ghi ngay khi mở trang bài) – là bằng chứng hoạt động cho loại C,
 * KHÔNG góp phần chứng minh hoàn thành (B vẫn cần đủ 8 seen + đủ câu cũ).
 * Không có trong recentLessons KHÔNG phải bằng chứng chưa mở (danh sách chỉ giữ 8 bài gần nhất).
 */
export function classifyV1Lesson({ activity, completedValue, spec, addedIds, inRecent = false }) {
  if (completedValue != null && completedValue !== false) return 'A';
  const seen = isObj(activity?.seen) ? activity.seen : {};
  const answers = isObj(activity?.answers) ? activity.answers : {};
  const hasActivity = Object.values(seen).some((v) => v === true) || Object.values(answers).some((v) => typeof v === 'boolean');
  if (!hasActivity && !inRecent) return 'D';
  if (!hasActivity) return 'C';
  if (!spec) return 'C';
  const allSeen = SECTION_KEYS.every((k) => seen[k] === true);
  const oldQuestions = spec.questionIds.filter((q) => !addedIds.has(q));
  const allOldAnswered = oldQuestions.every((q) => typeof answers[q] === 'boolean');
  return allSeen && allOldAnswered ? 'B' : 'C';
}

/**
 * v1 → v2.
 * opts: { specs: Map<lessonId, spec>, order: string[], addedIds: Set<qid>, now: number, sourceId: string }
 * Trả về { progress, report }.
 */
export function migrateV1toV2(v1, { specs, addedIds, now, sourceId }) {
  const p = createEmptyProgress();
  p.migratedFrom = 'v1';
  p.migratedAt = now;
  const report = { classes: { A: [], B: [], C: [], D: [] }, recentOnly: [], orphanLessons: [], orphanAnswers: 0, orphanSeen: 0, tests: 0, practice: null };
  const orphans = { lessons: {}, answers: {}, seen: {} };
  const attemptId = `v1:${sourceId}`;

  // Hồ sơ, cài đặt (updatedAt = 0: giá trị từ v1, mọi chỉnh sửa sau này đều mới hơn)
  if (isObj(v1.profile) && typeof v1.profile.name === 'string') p.profile.nickname = v1.profile.name.slice(0, 30);
  if (isObj(v1.settings)) {
    p.settings.largeText = v1.settings.largeText === true;
    p.settings.reduceMotion = v1.settings.reduceMotion === true;
  }
  if (Array.isArray(v1.recentLessons)) {
    p.recentLessons = v1.recentLessons.filter((r) => isObj(r) && typeof r.lessonId === 'string' && isTime(r.at)).map((r) => ({ lessonId: r.lessonId, at: r.at }));
  }

  // Bài học
  const completed = isObj(v1.completedLessons) ? v1.completedLessons : {};
  const activityAll = isObj(v1.lessonActivity) ? v1.lessonActivity : {};
  const recentIds = recentLessonIds(v1, specs); // chỉ ID còn trong nội dung → không tạo orphans giả
  const ids = [...new Set([...Object.keys(completed), ...Object.keys(activityAll), ...recentIds])];
  for (const id of ids) {
    const activity = isObj(activityAll[id]) ? activityAll[id] : {};
    const spec = specs.get(id);
    if (!spec) {
      orphans.lessons[id] = { completed: completed[id] ?? null, activity: structuredClone(activity) };
      report.orphanLessons.push(id);
      continue;
    }
    const inRecent = recentIds.has(id);
    const cls = classifyV1Lesson({ activity, completedValue: completed[id], spec, addedIds, inRecent });
    report.classes[cls].push(id);
    if (cls === 'C' && inRecent && classifyV1Lesson({ activity, completedValue: completed[id], spec, addedIds }) === 'D') report.recentOnly.push(id);
    if (cls === 'D') continue;
    const L = createEmptyLesson();
    const seen = isObj(activity.seen) ? activity.seen : {};
    for (const [k, v] of Object.entries(seen)) {
      if (SECTION_KEYS.includes(k) && v === true) L.seen[k] = now;
      else { (orphans.seen[id] ??= {})[k] = v; report.orphanSeen++; }
    }
    const answers = isObj(activity.answers) ? activity.answers : {};
    for (const [qid, v] of Object.entries(answers)) {
      if (spec.questionIds.includes(qid) && typeof v === 'boolean') L.answers[qid] = { attempts: { [attemptId]: { correct: v, at: now, source: 'v1' } } };
      else { (orphans.answers[id] ??= {})[qid] = v; report.orphanAnswers++; }
    }
    if (cls === 'A') {
      L.completedAt = isTime(completed[id]) ? completed[id] : now;
      L.source = 'v1-marked';
      L.markedAt = L.completedAt; // giao diện GĐ 2–3 hiển thị "đã đánh dấu" đúng như v1
    } else if (cls === 'B') {
      L.completedAt = now;
      L.source = 'v1-proven';
    }
    L.access = LEGACY_ACCESS;
    L.updatedAt = now;
    p.lessons[id] = L;
  }

  // Luyện tập: giữ nguyên bộ đếm v1 trong một bản ghi tổng hợp (không đếm lại, không mất)
  const pr = isObj(v1.practice) ? v1.practice : null;
  if (pr && (num(pr.sessions) || num(pr.answered) || num(pr.correct) || (isObj(pr.byLesson) && Object.keys(pr.byLesson).length))) {
    const byLesson = {};
    if (isObj(pr.byLesson)) for (const [lid, v] of Object.entries(pr.byLesson)) if (isObj(v)) byLesson[lid] = { answered: num(v.answered), correct: num(v.correct) };
    p.practiceSessions.push({ id: `v1-aggregate:${sourceId}`, kind: 'v1-aggregate', at: now, sessions: num(pr.sessions), answered: num(pr.answered), correct: num(pr.correct), byLesson });
    report.practice = { sessions: num(pr.sessions), answered: num(pr.answered), correct: num(pr.correct) };
  }

  // Bài kiểm tra: giữ nguyên toàn bộ (kể cả details) và đúng thứ tự
  if (Array.isArray(v1.tests)) {
    p.tests = v1.tests.filter((t) => isObj(t) && typeof t.id === 'string').map((t) => structuredClone(t));
    report.tests = p.tests.length;
  }

  if (Object.keys(orphans.lessons).length || Object.keys(orphans.answers).length || Object.keys(orphans.seen).length) p.orphans = orphans;
  return { progress: p, report };
}

/**
 * Kế hoạch chuyển đổi cho lớp lưu trữ (GĐ 2 thực thi). Hàm thuần: chỉ nói cần ghi gì.
 * input: { v1Raw: string|null, backupRaw: string|null, v2Raw: string|null }
 * Kết quả: { status, backupWrite: string|null, v2Write: object|null, report }
 *   – Bản sao lưu chỉ ghi khi CHƯA có, và là bản chép NGUYÊN VĂN chuỗi v1.
 *   – Đã có v2 hợp lệ → không ghi đè v2 (chạy lại an toàn).
 *   – v1 hỏng → vẫn sao lưu nguyên văn, v2 rỗng, không ném lỗi.
 *   – Không bao giờ yêu cầu xoá/sửa khoá v1.
 */
export function planMigration({ v1Raw, backupRaw, v2Raw }, opts) {
  const backupWrite = v1Raw != null && backupRaw == null ? v1Raw : null;
  if (v2Raw != null) {
    const v2 = parseV1(v2Raw); // chỉ để đọc JSON
    if (v2.ok && v2.data.schemaVersion === 2) return { status: 'already-v2', backupWrite, v2Write: null, report: null };
  }
  if (v1Raw == null) return { status: 'fresh', backupWrite: null, v2Write: createEmptyProgress(), report: null };
  const parsed = parseV1(v1Raw);
  if (!parsed.ok) return { status: 'v1-invalid', backupWrite, v2Write: createEmptyProgress(), report: { reason: parsed.reason } };
  const { progress, report } = migrateV1toV2(parsed.data, opts);
  return { status: 'migrated', backupWrite, v2Write: progress, report };
}
