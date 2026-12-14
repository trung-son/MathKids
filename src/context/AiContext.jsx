import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useSession } from './SessionContext.jsx';
import { aiConfigured, askAi, AiError } from '../services/aiTutor.js';
import { aiErrorInfo } from '../domain/ai/errors.js';
import { historyForRequest } from '../domain/ai/text.js';

/**
 * TRỢ LÝ AI – TRẠNG THÁI TRONG PHIÊN (chỉ trong bộ nhớ).
 *  – Hội thoại KHÔNG được lưu vào Firestore hay localStorage (bản đầu tiên): tải lại trang là mất.
 *  – Đặt bên trong SessionProvider (con của ProgressProvider có key theo phiên): đổi tài khoản / đăng xuất → provider
 *    được tạo lại → mọi hội thoại bị xoá và yêu cầu đang chạy bị huỷ (cleanup khi gỡ).
 *  – Mỗi yêu cầu gửi kèm expectUid: tài khoản trong Firebase đã đổi (tab khác) mà màn hình chưa kịp đổi → không gửi.
 *  – Mỗi lúc chỉ một yêu cầu; cách nhau ít nhất 3 giây (Worker cũng kiểm tra lại) – chống bấm đúp / Enter liên tục.
 *  – Khách (chưa đăng nhập) / chưa cấu hình: KHÔNG BAO GIỜ gửi yêu cầu; giao diện hiện lời mời đăng nhập.
 *  – AI không đổi đáp án, điểm, kết quả kiểm tra hay tiến độ: context này không gọi bất kì hàm ghi tiến độ nào.
 */
export const AI_MIN_GAP_MS = 3000;
const HISTORY_MODES = new Set(['tutor', 'solve', 'lesson', 'textbook']);

const AiContext = createContext(null);
let seq = 0;
const newId = (p) => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`;

/**
 * @param {{ ask?: Function, configured?: boolean, children: any }} props  ask / configured: thay thế khi kiểm thử
 */
export function AiProvider({ children, ask = askAi, configured = aiConfigured }) {
  const session = useSession();
  const uid = session.kind === 'account' ? session.uid : null;
  const reason = !configured ? 'not_configured' : !uid ? 'signed_out' : null;

  const [threads, setThreads] = useState({});
  const [pending, setPending] = useState(null); // { threadId, assistantId }
  const [quota, setQuota] = useState(null);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const ctrlRef = useRef(null);
  const busyRef = useRef(false);
  const lastSendRef = useRef(0);
  const aliveRef = useRef(true);
  const threadsRef = useRef(threads);
  threadsRef.current = threads;

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      ctrlRef.current?.abort();
    };
  }, []);

  const patch = useCallback((threadId, changes) => {
    setThreads((all) => {
      const list = all[threadId];
      if (!list) return all;
      return { ...all, [threadId]: list.map((m) => (changes[m.id] ? { ...m, ...changes[m.id] } : m)) };
    });
  }, []);

  const run = useCallback(async (threadId, userId, assistantId, payload) => {
    const ctrl = new AbortController();
    ctrlRef.current = ctrl;
    busyRef.current = true;
    lastSendRef.current = Date.now();
    setCooldownUntil(Date.now() + AI_MIN_GAP_MS);
    setPending({ threadId, assistantId });
    try {
      const res = await ask(payload, { signal: ctrl.signal, expectUid: uid });
      if (!aliveRef.current) return null;
      patch(threadId, {
        [userId]: { status: 'done' },
        [assistantId]: { status: 'done', text: res.reply, data: res.data || null, error: null, at: Date.now() },
      });
      if (res.quota) setQuota(res.quota);
      return res;
    } catch (e) {
      if (!aliveRef.current) return null;
      const code = e instanceof AiError ? e.code : 'server';
      const retryAfter = Number(e?.retryAfter) || 0;
      patch(threadId, {
        [userId]: { status: 'failed' },
        [assistantId]: { status: code === 'aborted' ? 'stopped' : 'error', error: aiErrorInfo(code, { retryAfter }) },
      });
      if ((code === 'too_fast' || code === 'rate_limited' || code === 'busy') && retryAfter > 0 && retryAfter < 120) {
        setCooldownUntil(Date.now() + retryAfter * 1000);
      }
      if (code === 'user_daily_limit') setQuota((q) => (q ? { ...q, remaining: 0 } : q));
      return null;
    } finally {
      if (ctrlRef.current === ctrl) ctrlRef.current = null;
      busyRef.current = false;
      if (aliveRef.current) setPending(null);
    }
  }, [ask, uid, patch]);

  /** Kiểm tra có gửi được ngay không → null (được) hoặc { code, retryAfter? }. */
  const blocked = useCallback(() => {
    if (reason) return { code: reason };
    if (busyRef.current) return { code: 'busy' };
    const wait = lastSendRef.current + AI_MIN_GAP_MS - Date.now();
    if (wait > 0) return { code: 'too_fast', retryAfter: Math.ceil(wait / 1000) };
    return null;
  }, [reason]);

  /**
   * Gửi một câu hỏi vào cuộc trò chuyện `threadId`.
   * @param {string} threadId
   * @param {{ mode: string, message?: string, context?: object, display?: string, history?: boolean }} req
   * @returns {{ ok: true, promise: Promise<object|null> } | { ok: false, code: string, retryAfter?: number }}
   */
  const send = useCallback((threadId, { mode, message = '', context, display, history = true }) => {
    const stop = blocked();
    if (stop) return { ok: false, ...stop };
    const payload = { mode };
    if (message) payload.message = message;
    if (context) payload.context = context;
    if (history && HISTORY_MODES.has(mode)) {
      const h = historyForRequest(threadsRef.current[threadId] || []);
      if (h.length) payload.history = h;
    }
    const userId = newId('u');
    const assistantId = newId('a');
    const now = Date.now();
    setThreads((all) => ({
      ...all,
      [threadId]: [
        ...(all[threadId] || []),
        { id: userId, role: 'user', text: display ?? message, status: 'sent', at: now },
        { id: assistantId, role: 'assistant', text: '', status: 'pending', payload, userId, at: now },
      ],
    }));
    return { ok: true, promise: run(threadId, userId, assistantId, payload) };
  }, [blocked, run]);

  /** Gửi lại đúng yêu cầu đã lỗi / đã dừng (giữ nguyên vị trí trong cuộc trò chuyện). */
  const retry = useCallback((threadId, assistantId) => {
    const msg = (threadsRef.current[threadId] || []).find((m) => m.id === assistantId);
    if (!msg?.payload || (msg.status !== 'error' && msg.status !== 'stopped')) return { ok: false, code: 'bad_request' };
    const stop = blocked();
    if (stop) return { ok: false, ...stop };
    patch(threadId, { [msg.userId]: { status: 'sent' }, [assistantId]: { status: 'pending', error: null } });
    return { ok: true, promise: run(threadId, msg.userId, assistantId, msg.payload) };
  }, [blocked, patch, run]);

  const cancel = useCallback(() => { ctrlRef.current?.abort(); }, []);

  const clear = useCallback((threadId) => {
    if (pending?.threadId === threadId) ctrlRef.current?.abort();
    setThreads((all) => {
      if (!all[threadId]) return all;
      const { [threadId]: _drop, ...rest } = all;
      return rest;
    });
  }, [pending]);

  const value = useMemo(() => ({
    configured,
    available: !reason,
    reason,
    threads,
    pending,
    busy: !!pending,
    quota,
    cooldownUntil,
    send,
    retry,
    cancel,
    clear,
    blocked,
  }), [configured, reason, threads, pending, quota, cooldownUntil, send, retry, cancel, clear, blocked]);

  return <AiContext.Provider value={value}>{children}</AiContext.Provider>;
}

export function useAi() {
  const ctx = useContext(AiContext);
  if (!ctx) throw new Error('useAi phải dùng bên trong <AiProvider>');
  return ctx;
}

/** Như useAi nhưng trả về null khi không có AiProvider (nút AI gắn vào component dùng chung). */
export const useAiOptional = () => useContext(AiContext);

const EMPTY = Object.freeze([]);
/** Tin nhắn của một cuộc trò chuyện + trạng thái gửi của chính cuộc trò chuyện đó. */
export function useAiThread(threadId) {
  const ai = useAi();
  const messages = ai.threads[threadId] || EMPTY;
  return { ...ai, messages, sending: ai.pending?.threadId === threadId };
}
