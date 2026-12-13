import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { LESSON_SPECS, LESSON_ORDER } from '../services/lessonSpecs.js';
import { toLegacyView, createEmptyProgress, nextTime, withClock } from '../domain/progressModel.js';
import { mergeProgress, mergeGuestIntoAccount } from '../domain/merge.js';
import { stableStringify } from '../domain/sync.js';
import * as act from '../domain/legacyActions.js';
import { recordGameSession } from '../domain/games.js';
import * as seq from '../domain/sequence.js';
import { reconcileAll, lessonStatus as statusOf, lessonCursor, resumeLessonId } from '../domain/progression.js';
import { lessonSectionView } from '../domain/sectionProgress.js';
import { LoadingState } from '../components/ui/StateView.jsx';

/**
 * Tiến độ học tập.
 * GĐ 2: dữ liệu bên trong là v2 (LocalAdapter); giao diện nhận `state` dạng v1 (toLegacyView).
 * GĐ 3: ghi nhận hoàn thành 8 phần.
 * GĐ 4 (đã điều chỉnh): 75 bài học tự do; trong bài học lần lượt 8 phần – mọi ghi nhận đi qua các hàm của
 *       domain/sequence.js (phần chưa mở → không ghi). Sau mỗi thay đổi và khi tải dữ liệu: reconcileAll
 *       (đủ 8 phần → hoàn thành bài). Không còn hành động đánh dấu hoàn thành thủ công.
 *       Không lưu "phần hiện tại": suy ra bằng lessonCursor (phần chưa hoàn thành đầu tiên).
 * ID lượt thử và thời điểm máy được lấy NGOÀI hàm cập nhật (StrictMode có thể gọi hàm cập nhật hai lần).
 *
 * Adapter lưu trữ – truyền qua props, nơi tạo là App.jsx (khách: services/storage.js; tài khoản: services/accountStore.js):
 *   { load(), save(progress) → boolean, saveMerged?(progress) → { ok, progress }, read?() → progress | null,
 *     newId() → string, storageKey?: string }
 *   – load(): trả về kết quả NGAY ({ progress, status, readOnly, error }) hoặc một Promise của kết quả đó (GĐ 2 tài khoản:
 *     thiết bị mới chưa có bản trên máy → chờ lượt đồng bộ đầu tiên với cloud). Trong lúc chờ: hiện "Đang tải…".
 *   – saveMerged(): ĐỌC → GỘP → GHI (tab khác vừa ghi thì gộp trước) và trả về bản đã lưu → Provider dùng bản đó.
 *   – storageKey: khoá LocalStorage; sự kiện 'storage' của khoá này (tab khác ghi) được GỘP vào state, không thay thế
 *     (GĐ 2: trước đây thay thế → tab này mất thao tác chưa kịp lưu).
 * session (tuỳ chọn, GĐ 2 tài khoản): { engine: { notifyLocalChange() }, subscribeData(fn) → huỷ } – mỗi lần lưu xong báo
 *   bộ máy đồng bộ; bộ máy tải được dữ liệu mới từ cloud → gộp vào state.
 * Mọi thao tác dùng THỜI ĐIỂM LOGIC (nextTime: ≥ đồng hồ máy và > mọi thời điểm đã thấy) → bản sửa sau luôn thắng khi
 * gộp nhiều thiết bị, kể cả khi đồng hồ máy sai.
 * Adapter được GIỮ CỐ ĐỊNH suốt vòng đời Provider (giá trị của lần render đầu). Muốn đổi nguồn dữ liệu (vd. khách ↔
 * tài khoản) thì tạo lại Provider bằng `key` mới – không bao giờ trộn state của nguồn cũ vào nguồn mới.
 */
const ProgressContext = createContext(null);

const settle = (p, now) => reconcileAll(p, LESSON_SPECS, LESSON_ORDER, now);
const specOf = (id) => LESSON_SPECS.get(id);
const isThenable = (x) => x != null && typeof x.then === 'function';

function checkAdapter(a) {
  if (!a || typeof a.load !== 'function' || typeof a.save !== 'function' || typeof a.newId !== 'function') {
    throw new Error('ProgressProvider cần prop `adapter` có load(), save(), newId()');
  }
  return a;
}

const readyBox = (r) => ({ phase: 'ready', progress: r.progress, loadError: r.error ?? null, readOnly: !!r.readOnly, status: r.status });

/** Gộp dữ liệu từ nơi khác (tab khác, cloud) vào state – không bao giờ thay thế; dữ liệu không gộp được thì bỏ qua. */
function absorb(current, incoming, now) {
  if (!incoming) return current;
  try {
    const merged = settle(mergeProgress(current, incoming), now);
    return stableStringify(merged) === stableStringify(current) ? current : merged;
  } catch {
    return current; // vd. khác chủ dữ liệu – không bao giờ trộn
  }
}

export function ProgressProvider({ adapter: adapterProp, session = null, children }) {
  const [adapter] = useState(() => checkAdapter(adapterProp));
  const [box, setBox] = useState(() => {
    const r = adapter.load();
    if (isThenable(r)) return { phase: 'loading', pending: r, progress: createEmptyProgress(), loadError: null, readOnly: true, status: 'loading' };
    return readyBox(r);
  });
  const [saveFailed, setSaveFailed] = useState(box.phase === 'ready' && (box.readOnly || box.status === 'save-failed'));
  const savedRef = useRef(box.phase === 'ready' ? box.progress : null); // bản vừa đọc/lưu – không lưu lại

  // Tải bất đồng bộ (thiết bị mới đăng nhập: chờ cloud)
  useEffect(() => {
    if (box.phase !== 'loading') return undefined;
    let alive = true;
    box.pending.then(
      (r) => { if (!alive) return; savedRef.current = r.progress; setSaveFailed(!!r.readOnly || r.status === 'save-failed'); setBox(readyBox(r)); },
      (e) => { if (!alive) return; const p = createEmptyProgress(); savedRef.current = p; setBox({ phase: 'ready', progress: p, loadError: e, readOnly: false, status: 'load-failed' }); },
    );
    return () => { alive = false; };
  }, [box.phase, box.pending]);

  // origin: nguồn của lần đổi gần nhất – 'local' (thao tác của người dùng trên máy này) hay 'system' (đối chiếu sau khi tải,
  // gộp dữ liệu từ cloud / tab khác). Thông báo thành tích chỉ dựa vào 'local' → không bật lại khi tải trang hay đồng bộ.
  const update = useCallback((fn, origin = 'system') => {
    setBox((b) => {
      if (b.phase !== 'ready') return b;
      const next = fn(b.progress);
      return next === b.progress ? b : { ...b, progress: next, origin };
    });
  }, []);

  /** Cập nhật với thời điểm logic t (lấy đồng hồ máy NGOÀI hàm cập nhật; t tính từ state → StrictMode gọi 2 lần vẫn y hệt). */
  const updateAt = useCallback((fn, origin = 'local') => {
    const now = Date.now();
    update((p) => {
      const t = nextTime(p, now);
      return withClock(p, fn(p, t), t);
    }, origin);
  }, [update]);

  // Lưu mỗi khi thay đổi (bỏ qua bản vừa đọc). Chế độ chỉ đọc (sao lưu v1 thất bại) → không lưu.
  useEffect(() => {
    if (box.phase !== 'ready' || box.progress === savedRef.current) return;
    if (box.readOnly) { setSaveFailed(true); return; }
    const r = adapter.saveMerged ? adapter.saveMerged(box.progress) : { ok: adapter.save(box.progress), progress: box.progress };
    savedRef.current = box.progress;
    setSaveFailed(!r.ok);
    if (!r.ok) return;
    session?.engine?.notifyLocalChange?.();
    // Tab khác vừa ghi: bản đã lưu = bản gộp → hiển thị bản gộp (không mất thao tác của tab nào)
    if (r.progress && r.progress !== box.progress) {
      const now = Date.now();
      setBox((b) => (b.progress === box.progress ? { ...b, progress: absorb(b.progress, r.progress, now), origin: 'system' } : b));
    }
  }, [box.phase, box.progress, box.readOnly, adapter, session]);

  // Đối chiếu sau khi tải dữ liệu (vd. bài đã đủ 8 phần nhưng chưa ghi hoàn thành). Không đổi gì → không ghi.
  useEffect(() => {
    if (box.phase !== 'ready') return;
    const now = Date.now();
    update((p) => settle(p, now));
  }, [update, box.phase]);

  // Đồng bộ giữa các tab (khoá do adapter cho biết): GỘP bản của tab khác vào state
  useEffect(() => {
    const key = adapter.storageKey;
    if (!key) return undefined;
    const onStorage = (e) => {
      if (e.key !== key || e.newValue == null) return;
      const incoming = adapter.read ? adapter.read() : adapter.load()?.progress;
      if (!incoming || isThenable(incoming)) return;
      const now = Date.now();
      setBox((b) => (b.phase !== 'ready' ? b : { ...b, progress: absorb(b.progress, incoming, now), loadError: null, origin: 'system' }));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [adapter]);

  // Dữ liệu mới từ cloud (bộ máy đồng bộ vừa gộp và lưu trên máy) → gộp vào state
  useEffect(() => {
    if (!session?.subscribeData) return undefined;
    return session.subscribeData((incoming) => {
      const now = Date.now();
      setBox((b) => (b.phase !== 'ready' ? b : { ...b, progress: absorb(b.progress, incoming, now), origin: 'system' }));
    });
  }, [session]);

  // Nhắc khi dev: adapter đổi giữa chừng không có tác dụng (phải đổi `key` của Provider)
  useEffect(() => {
    if (import.meta.env.DEV && adapterProp !== adapter) {
      console.warn('ProgressProvider: prop `adapter` đã đổi nhưng Provider vẫn dùng adapter ban đầu – hãy đổi `key` để tạo lại Provider.');
    }
  }, [adapterProp, adapter]);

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
        updateAt((p, t) => act.visitLesson(p, lessonId, t));
      },
      /** Mở bài: đối chiếu dữ liệu cũ (vd. câu trả lời v1) theo đúng thứ tự phần. */
      reconcileLesson() {
        const now = Date.now();
        update((p) => settle(p, now));
      },
      recordPractice(results) {
        // results: [{ lessonId, correct: boolean }] – khu Luyện tập tự do, không liên quan khóa bài
        const id = `ps-${adapter.newId()}`;
        updateAt((p, t) => act.recordPracticeSession(p, results, { id, at: t }));
      },
      recordLessonAnswer(lessonId, questionId, correct) {
        const id = `a-${adapter.newId()}`;
        updateAt((p, t) => {
          const spec = specOf(lessonId);
          return spec ? settle(seq.recordAttempt(p, lessonId, questionId, { id, correct: !!correct, at: t }, spec, LESSON_ORDER).progress, t) : p;
        });
      },
      confirmSection(lessonId, key) {
        updateAt((p, t) => {
          const spec = specOf(lessonId);
          return spec ? settle(seq.confirmSection(p, lessonId, key, spec, LESSON_ORDER, t).progress, t) : p;
        });
      },
      markDiscoveryStepSeen(lessonId, stepIndex) {
        updateAt((p, t) => {
          const spec = specOf(lessonId);
          return spec ? seq.markDiscoveryStepSeen(p, lessonId, stepIndex, spec, LESSON_ORDER, t).progress : p;
        });
      },
      markExampleDone(lessonId, exampleIndex) {
        updateAt((p, t) => {
          const spec = specOf(lessonId);
          return spec ? settle(seq.markExampleDone(p, lessonId, exampleIndex, spec, LESSON_ORDER, t).progress, t) : p;
        });
      },
      markTextbookOpened(lessonId) {
        updateAt((p, t) => {
          const spec = specOf(lessonId);
          return spec ? seq.markTextbookOpened(p, lessonId, spec, LESSON_ORDER, t).progress : p;
        });
      },
      saveTestResult(result) {
        update((p) => act.saveTestResult(p, result), 'local');
      },
      setProfileName(name) {
        updateAt((p, t) => act.setNickname(p, name, t));
      },
      setSetting(key, value) {
        updateAt((p, t) => act.setSetting(p, key, value, t));
      },
      /** Ảnh đại diện minh hoạ (mã trong src/data/avatars.js). */
      setAvatar(avatar) {
        updateAt((p, t) => act.setAvatar(p, avatar, t));
      },
      /** Lưu một lượt chơi trò chơi (GĐ 3): bản ghi practiceSessions kind 'game', ID ngẫu nhiên → không trùng khi đồng bộ. */
      recordGame(result) {
        const id = `gm-${adapter.newId()}`;
        updateAt((p, t) => recordGameSession(p, result, { id, at: t }));
      },
      /** "Xoá toàn bộ tiến độ": tăng thế hệ (đánh dấu xoá) – bản cũ ở tab/thiết bị/cloud khác không quay lại. */
      resetAll() {
        updateAt((p, t) => act.resetProgress(p, t));
      },
      /** Nhập tiến độ khách vào tài khoản đang đăng nhập (CHỈ gọi sau khi người dùng đồng ý). */
      importGuestProgress(guestProgress) {
        // 'system': nhập cả lô tiến độ cũ → không bật hàng loạt thông báo thành tích
        updateAt((p, t) => settle(mergeGuestIntoAccount(p, guestProgress, { confirmed: true }).progress, t), 'system');
      },
      /** ID ngẫu nhiên (duy nhất trên mọi thiết bị) – vd. cho bài kiểm tra. */
      newId: () => adapter.newId(),
    }),
    [update, updateAt, adapter],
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
    () => ({ state, progress, ...derived, ...actions, loadError: box.loadError, saveFailed, loadStatus: box.status, owner: progress.owner, changeOrigin: box.origin || 'system' }),
    [state, progress, derived, actions, box.loadError, box.status, saveFailed, box.origin],
  );

  if (box.phase !== 'ready') {
    return (
      <div className="app-loading">
        <LoadingState text="Đang tải tiến độ học tập từ tài khoản…" />
      </div>
    );
  }
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress phải dùng bên trong <ProgressProvider>');
  return ctx;
}
