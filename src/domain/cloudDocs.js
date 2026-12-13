/**
 * TÀI LIỆU CLOUD (Firestore) ↔ TIẾN ĐỘ v2 – hàm thuần, không phụ thuộc Firebase.
 *
 * Không lưu cả lịch sử học vào MỘT tài liệu (giới hạn 1 MiB/tài liệu): mỗi nhóm dữ liệu một tài liệu riêng.
 *
 *   users/{uid}                         gốc: { schema: 2, gen, rev, resetAt, clock, updatedAt, createdAt }
 *   users/{uid}/profile/main            hồ sơ, tên hiển thị:   { nickname, updatedAt, avatar? }
 *   users/{uid}/settings/main           cài đặt cá nhân:       { largeText, reduceMotion, updatedAt }
 *   users/{uid}/progress/main           tiến độ chung:         { migratedFrom, migratedAt, recentLessons, orphansJson, extrasJson }
 *   users/{uid}/lessons/{lessonId}      MỘT bài học:           { lessonId, completedAt (bài đã hoàn thành), sections / seen /
 *                                                                discoverySeen / examplesDone (phần đã xem, đã xong), answers… }
 *   users/{uid}/practice/{id}           MỘT lượt luyện tập / lượt chơi trò chơi (kind 'game'): { session }
 *   users/{uid}/tests/{id}              MỘT bài kiểm tra:      { id, kindId, title, score, total, correct, finishedAt…, json }
 *
 * Mọi tài liệu con có thêm { gen, rev }: gen = thế hệ dữ liệu (tài liệu có gen < gen của gốc là dữ liệu trước lần
 * "Xoá toàn bộ tiến độ" → bị bỏ qua khi đọc và bị xoá khi đồng bộ); rev = số phiên bản của gốc lúc ghi (đọc phần thay đổi
 * bằng truy vấn rev > rev đã biết, không phải đọc lại tất cả).
 *
 * Firestore không nhận undefined → mọi nội dung được làm sạch qua JSON. Kết quả kiểm tra (cấu trúc câu hỏi đa dạng) và dữ
 * liệu v1 lạ (orphans, khoá tuỳ ý) được lưu thêm dạng chuỗi JSON để không vướng quy tắc tên trường / mảng lồng mảng.
 */
import { SCHEMA_VERSION, normalizeLesson, normalizeProgress, extraKeys } from './progressModel.js';
import { stableStringify } from './sync.js';

export const GROUPS = ['profile', 'settings', 'progress', 'lessons', 'practice', 'tests'];
export const SINGLETONS = new Set(['profile', 'settings', 'progress']);
export const SINGLETON_ID = 'main';
/** Nhóm có thể xoá từng tài liệu khi đồng bộ (bài kiểm tra cũ hơn 30 bài mới nhất…). */
export const DELETABLE = new Set(['lessons', 'practice', 'tests']);

const clean = (x) => (x === undefined ? null : JSON.parse(JSON.stringify(x)));
const isObj = (x) => x != null && typeof x === 'object' && !Array.isArray(x);

/** ID tài liệu an toàn cho Firestore: giữ chữ, số, '_' và '-'; ký tự khác → "~" + mã hex (đảo ngược được). */
export function docIdFor(id) {
  return String(id).replace(/[^A-Za-z0-9_-]/g, (c) => `~${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
}
export function idFromDocId(docId) {
  return String(docId).replace(/~([0-9a-f]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

export const pathOf = (group, docId) => `${group}/${docId}`;
export function splitPath(path) {
  const i = path.indexOf('/');
  return { group: path.slice(0, i), docId: path.slice(i + 1) };
}

/** Băm 53 bit (cyrb53) của chuỗi – chỉ để biết tài liệu có đổi không (không dùng cho bảo mật). */
export function hash53(str) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

/** Mã băm của nội dung một tài liệu ở một thế hệ (đổi thế hệ → mọi tài liệu được ghi lại). */
export const payloadHash = (payload, gen) => hash53(`${gen}|${stableStringify(payload)}`);

/* ---------------- Mã hoá: tiến độ → tài liệu ---------------- */

function testPayload(t) {
  const c = clean(t);
  return {
    id: c.id,
    kindId: typeof c.kindId === 'string' ? c.kindId : null,
    title: typeof c.title === 'string' ? c.title : null,
    score: typeof c.score === 'number' ? c.score : null,
    total: typeof c.total === 'number' ? c.total : null,
    correct: typeof c.correct === 'number' ? c.correct : null,
    finishedAt: typeof c.finishedAt === 'number' ? c.finishedAt : null,
    json: JSON.stringify(c),
  };
}

/**
 * Chia một bản tiến độ (đã chuẩn hoá) thành các tài liệu.
 * @returns {{ root: { schema, gen, resetAt, clock }, docs: Map<string, object> }}  khoá Map = "nhóm/idTàiLiệu"
 */
export function encodeProgress(raw) {
  const p = normalizeProgress(raw);
  const docs = new Map();
  docs.set(pathOf('profile', SINGLETON_ID), { nickname: p.profile.nickname, updatedAt: p.profile.updatedAt, ...(p.profile.avatar ? { avatar: p.profile.avatar } : {}) });
  docs.set(pathOf('settings', SINGLETON_ID), { largeText: p.settings.largeText, reduceMotion: p.settings.reduceMotion, updatedAt: p.settings.updatedAt });
  const extras = {};
  for (const k of extraKeys(p)) extras[k] = p[k];
  docs.set(pathOf('progress', SINGLETON_ID), {
    migratedFrom: p.migratedFrom,
    migratedAt: p.migratedAt,
    recentLessons: p.recentLessons.map((r) => ({ lessonId: r.lessonId, at: r.at })),
    orphansJson: p.orphans == null ? null : JSON.stringify(p.orphans),
    extrasJson: Object.keys(extras).length ? JSON.stringify(extras) : null,
  });
  for (const [lessonId, L] of Object.entries(p.lessons)) docs.set(pathOf('lessons', docIdFor(lessonId)), { lessonId, ...clean(L) });
  for (const s of p.practiceSessions) docs.set(pathOf('practice', docIdFor(s.id)), { session: clean(s) });
  for (const t of p.tests) docs.set(pathOf('tests', docIdFor(t.id)), testPayload(t));
  return { root: { schema: SCHEMA_VERSION, gen: p.gen, resetAt: p.resetAt, clock: p.clock }, docs };
}

/* ---------------- Giải mã: tài liệu → tiến độ ---------------- */

/** Bỏ trường kỹ thuật (gen, rev, thời điểm máy chủ) – còn lại là nội dung. */
export function stripMeta(data) {
  if (!isObj(data)) return {};
  const { gen: _g, rev: _r, updatedAtServer: _u, ...rest } = data;
  return rest;
}

function decodeOne(p, group, docId, payload) {
  try {
    if (group === 'profile') p.profile = { nickname: payload.nickname, updatedAt: payload.updatedAt, ...(payload.avatar ? { avatar: payload.avatar } : {}) };
    else if (group === 'settings') p.settings = { largeText: payload.largeText, reduceMotion: payload.reduceMotion, updatedAt: payload.updatedAt };
    else if (group === 'progress') {
      p.migratedFrom = payload.migratedFrom ?? null;
      p.migratedAt = payload.migratedAt ?? null;
      p.recentLessons = Array.isArray(payload.recentLessons) ? payload.recentLessons : [];
      if (typeof payload.orphansJson === 'string') p.orphans = JSON.parse(payload.orphansJson);
      if (typeof payload.extrasJson === 'string') Object.assign(p, JSON.parse(payload.extrasJson));
    } else if (group === 'lessons') {
      const lessonId = typeof payload.lessonId === 'string' ? payload.lessonId : idFromDocId(docId);
      const { lessonId: _l, ...L } = payload;
      p.lessons[lessonId] = normalizeLesson(L);
    } else if (group === 'practice') {
      if (isObj(payload.session) && typeof payload.session.id === 'string') p.practiceSessions.push(payload.session);
    } else if (group === 'tests') {
      const t = typeof payload.json === 'string' ? JSON.parse(payload.json) : null;
      if (isObj(t) && typeof t.id === 'string') p.tests.push(t);
    }
  } catch { /* tài liệu hỏng: bỏ qua tài liệu đó, không làm hỏng phần còn lại */ }
}

/**
 * Ghép các tài liệu (cùng thế hệ với gốc) thành một bản tiến độ v2 – có thể là bản THIẾU (chỉ các tài liệu vừa đổi):
 * phép gộp là phép hợp, nên gộp bản thiếu vào bản trên máy vẫn đúng.
 * @param root  dữ liệu tài liệu gốc ({ gen, resetAt, clock } – thiếu thì coi như thế hệ 0)
 * @param docs  [{ group, docId, data }] (data chứa cả gen/rev; tài liệu khác thế hệ của gốc bị bỏ qua)
 * @param owner chủ dữ liệu gắn vào bản kết quả ({ kind: 'account', uid })
 */
export function decodeDocs(root, docs, owner = null) {
  const gen = Number.isInteger(root?.gen) && root.gen >= 0 ? root.gen : 0;
  const p = normalizeProgress({ owner, gen, resetAt: root?.resetAt ?? null, clock: root?.clock ?? 0 });
  for (const d of docs || []) {
    if (!d || !GROUPS.includes(d.group)) continue;
    if ((Number.isInteger(d.data?.gen) ? d.data.gen : 0) !== gen) continue;
    decodeOne(p, d.group, d.docId, stripMeta(d.data));
  }
  return normalizeProgress({ ...p, schemaVersion: SCHEMA_VERSION });
}

/** Mã băm của một tài liệu đã đọc về, tính trên dạng CHUẨN (giải mã rồi mã hoá lại) để so được với bản trên máy. */
export function remoteDocHash(group, docId, data, gen) {
  const one = decodeDocs({ gen }, [{ group, docId, data: { ...data, gen } }]);
  const path = pathOf(group, docId);
  const enc = encodeProgress(one).docs.get(path);
  return enc ? payloadHash(enc, gen) : null;
}
