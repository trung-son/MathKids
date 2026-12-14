/**
 * GIỚI HẠN LƯỢT DÙNG (Cloudflare D1 – gói Free).
 *
 *  – Mỗi học sinh: tối đa `userDaily` lượt/ngày (mặc định 20), cách nhau ít nhất `minIntervalMs` (3 giây),
 *    mỗi lúc chỉ một lượt đang chạy (chống bấm gửi liên tục / gửi trùng).
 *  – Toàn hệ thống: ngân sách `neuronBudget` Neurons/ngày (mặc định 8 000, thấp hơn 10 000 Neurons miễn phí của
 *    Workers AI) và tối đa `globalDailyRequests` lượt/ngày (chốt chặn thứ hai khi không đo được Neurons).
 *  – "Ngày" tính theo giờ UTC vì hạn mức Workers AI làm mới lúc 00:00 UTC (7:00 sáng giờ Việt Nam).
 *
 * Cách giữ chỗ (không vượt ngân sách kể cả khi nhiều yêu cầu đến cùng lúc):
 *  1. Giữ một lượt của học sinh bằng MỘT câu lệnh có điều kiện (UPSERT … WHERE … RETURNING) – D1 chạy từng câu lệnh
 *     một cách nguyên tử nên hai yêu cầu cùng lúc không thể cùng vượt điều kiện.
 *  2. Giữ chỗ Neurons ƯỚC LƯỢNG (tối đa) trong ngân sách chung, cũng bằng một câu lệnh có điều kiện. Không đủ → trả lại
 *     lượt của học sinh.
 *  3. Gọi mô hình xong: thay phần giữ chỗ bằng số Neurons thật (tính từ `usage` mà mô hình trả về); không có `usage`
 *     thì giữ nguyên số ước lượng (luôn tính dư, không tính thiếu). Lỗi do mô hình → trả lại lượt cho học sinh.
 * Không lưu UID thô: chỉ lưu SHA-256(muối + ":" + uid).
 */
export const DEFAULT_LIMITS = Object.freeze({
  userDaily: 20,
  minIntervalMs: 3000,
  maxQuestionChars: 500,
  neuronBudget: 8000,
  globalDailyRequests: 400,
  inflightTtlMs: 60000,
  keepDays: 7,
});

const intIn = (v, min, max, dflt) => {
  if (v === undefined || v === null || v === '') return dflt;
  const n = Number(v);
  return Number.isFinite(n) && n >= min && n <= max ? Math.floor(n) : dflt;
};

/** Đọc cấu hình từ biến môi trường; giá trị sai hoặc ngoài khoảng an toàn → dùng mặc định. */
export function readLimits(env = {}) {
  return {
    userDaily: intIn(env.AI_USER_DAILY_LIMIT, 1, 200, DEFAULT_LIMITS.userDaily),
    minIntervalMs: intIn(env.AI_MIN_INTERVAL_MS, 1000, 600000, DEFAULT_LIMITS.minIntervalMs),
    maxQuestionChars: intIn(env.AI_MAX_QUESTION_CHARS, 50, 500, DEFAULT_LIMITS.maxQuestionChars),
    // Không bao giờ cho đặt quá 9 500 Neurons/ngày: luôn chừa phần dư dưới mức miễn phí 10 000
    neuronBudget: intIn(env.AI_DAILY_NEURON_BUDGET, 100, 9500, DEFAULT_LIMITS.neuronBudget),
    globalDailyRequests: intIn(env.AI_DAILY_GLOBAL_MAX_REQUESTS, 1, 5000, DEFAULT_LIMITS.globalDailyRequests),
    inflightTtlMs: DEFAULT_LIMITS.inflightTtlMs,
    keepDays: DEFAULT_LIMITS.keepDays,
  };
}

export const dayKey = (now) => new Date(now).toISOString().slice(0, 10);

export function nextResetAt(now) {
  const d = new Date(now);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
}

export async function hashUser(uid, salt) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${uid}`));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const SQL = {
  userReserve: `INSERT INTO ai_user_usage (day, user_hash, requests, last_at, inflight_until) VALUES (?1, ?2, 1, ?3, ?4)
ON CONFLICT (day, user_hash) DO UPDATE SET requests = requests + 1, last_at = ?3, inflight_until = ?4
WHERE requests < ?5 AND last_at <= ?6 AND inflight_until <= ?3
RETURNING requests`,
  userGet: 'SELECT requests, last_at, inflight_until FROM ai_user_usage WHERE day = ?1 AND user_hash = ?2',
  userUndo: 'UPDATE ai_user_usage SET requests = MAX(requests - 1, 0), inflight_until = 0 WHERE day = ?1 AND user_hash = ?2',
  userSettle: 'UPDATE ai_user_usage SET inflight_until = 0, requests = MAX(requests - ?3, 0) WHERE day = ?1 AND user_hash = ?2',
  globalReserve: `INSERT INTO ai_global_usage (day, requests, neurons, reserved, failures, estimated) VALUES (?1, 1, 0, ?2, 0, 0)
ON CONFLICT (day) DO UPDATE SET requests = requests + 1, reserved = reserved + ?2
WHERE neurons + reserved + ?2 <= ?3 AND requests < ?4
RETURNING requests`,
  globalSettle: `UPDATE ai_global_usage SET reserved = MAX(reserved - ?2, 0), neurons = neurons + ?3,
failures = failures + ?4, estimated = estimated + ?5 WHERE day = ?1`,
  globalExhaust: 'UPDATE ai_global_usage SET neurons = MAX(neurons, ?2) WHERE day = ?1',
  purgeUser: 'DELETE FROM ai_user_usage WHERE day < ?1',
  purgeGlobal: 'DELETE FROM ai_global_usage WHERE day < ?1',
};

export function createLimiter(db, limits) {
  const L = limits;
  return {
    /**
     * @returns {Promise<{ok: true, ticket: object, userUsed: number, resetAt: number}
     *   | {ok: false, code: 'too_fast'|'busy'|'user_daily_limit'|'global_daily_limit', retryAfter: number}>}
     */
    async reserve({ userHash, now, estimate }) {
      const day = dayKey(now);
      const resetAt = nextResetAt(now);
      const untilReset = Math.max(1, Math.ceil((resetAt - now) / 1000));
      const user = await db.prepare(SQL.userReserve)
        .bind(day, userHash, now, now + L.inflightTtlMs, L.userDaily, now - L.minIntervalMs)
        .first();
      if (!user) {
        const row = await db.prepare(SQL.userGet).bind(day, userHash).first();
        if (row && row.requests >= L.userDaily) return { ok: false, code: 'user_daily_limit', retryAfter: untilReset };
        if (row && row.inflight_until > now) return { ok: false, code: 'busy', retryAfter: Math.ceil(L.minIntervalMs / 1000) };
        const wait = row ? row.last_at + L.minIntervalMs - now : L.minIntervalMs;
        return { ok: false, code: 'too_fast', retryAfter: Math.max(1, Math.ceil(wait / 1000)) };
      }
      const global = await db.prepare(SQL.globalReserve)
        .bind(day, estimate, L.neuronBudget, L.globalDailyRequests)
        .first();
      if (!global) {
        await db.prepare(SQL.userUndo).bind(day, userHash).run();
        return { ok: false, code: 'global_daily_limit', retryAfter: untilReset };
      }
      return { ok: true, ticket: { day, userHash, estimate }, userUsed: user.requests, resetAt };
    },

    /** Ghi kết quả một lượt: Neurons thật (hoặc ước lượng), bỏ giữ chỗ, mở khoá "đang chạy", trả lượt nếu lỗi. */
    async settle(ticket, { neurons = 0, estimated = false, failed = false, refundUser = false, exhausted = false } = {}) {
      const stmts = [
        db.prepare(SQL.globalSettle).bind(ticket.day, ticket.estimate, neurons, failed ? 1 : 0, estimated ? 1 : 0),
        db.prepare(SQL.userSettle).bind(ticket.day, ticket.userHash, refundUser ? 1 : 0),
      ];
      // Workers AI báo đã hết Neurons miễn phí: khoá ngân sách hôm nay, các lượt sau dừng ngay, không gọi mô hình nữa
      if (exhausted) stmts.push(db.prepare(SQL.globalExhaust).bind(ticket.day, L.neuronBudget));
      await db.batch(stmts);
    },

    /** Xoá số liệu cũ hơn `keepDays` ngày. */
    async purge(now) {
      const cutoff = dayKey(now - L.keepDays * 86400000);
      await db.batch([db.prepare(SQL.purgeUser).bind(cutoff), db.prepare(SQL.purgeGlobal).bind(cutoff)]);
    },
  };
}
