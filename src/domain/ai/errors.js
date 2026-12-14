/**
 * Thông báo lỗi tiếng Việt cho Trợ lý AI (hàm thuần – có test).
 * Mã lỗi đến từ Worker (error.code) hoặc từ website (mất mạng, quá giờ, chưa đăng nhập…).
 *  tone:   'info' | 'warn' | 'error' (màu của khung thông báo)
 *  retry:  có nên hiện nút "Thử lại"
 *  action: 'login' – hiện nút Đăng nhập
 */
const INFO = {
  not_configured: { text: 'Trợ lý AI chưa được bật trên trang này.', tone: 'info' },
  signed_out: { text: 'Em cần đăng nhập để dùng Trợ lý AI.', tone: 'info', action: 'login' },
  session_changed: { text: 'Tài khoản vừa thay đổi. Em gửi lại câu hỏi nhé.', tone: 'warn', retry: true },
  reauth: { text: 'Phiên đăng nhập đã hết hạn. Em đăng nhập lại rồi hỏi tiếp nhé.', tone: 'warn', action: 'login' },
  network: { text: 'Không kết nối được tới Trợ lý AI. Em kiểm tra mạng rồi thử lại nhé.', tone: 'error', retry: true },
  timeout: { text: 'Trợ lý trả lời lâu quá. Em thử lại nhé.', tone: 'error', retry: true },
  aborted: { text: 'Em đã dừng câu trả lời.', tone: 'info' },
  bad_response: { text: 'Trợ lý trả lời chưa đúng cách. Em thử lại nhé.', tone: 'error', retry: true },
  server: { text: 'Trợ lý AI đang gặp lỗi. Em thử lại sau nhé.', tone: 'error', retry: true },
  forbidden: { text: 'Trang web này chưa được phép dùng Trợ lý AI.', tone: 'error' },
  forbidden_origin: { text: 'Trang web này chưa được phép dùng Trợ lý AI.', tone: 'error' },
  rate_limited: { text: 'Em hỏi nhanh quá. Đợi vài giây rồi hỏi tiếp nhé.', tone: 'warn', retry: true },
  too_fast: { text: 'Em hỏi nhanh quá. Đợi vài giây rồi hỏi tiếp nhé.', tone: 'warn', retry: true },
  busy: { text: 'Trợ lý đang trả lời câu trước. Em đợi một chút nhé.', tone: 'warn', retry: true },
  user_daily_limit: { text: 'Hôm nay em đã dùng hết lượt hỏi Trợ lý AI.', tone: 'info', daily: true },
  global_daily_limit: { text: 'Hôm nay Trợ lý AI đã hết lượt dùng chung.', tone: 'info', daily: true },
  ai_quota_exhausted: { text: 'Hôm nay Trợ lý AI đã hết lượt miễn phí.', tone: 'info', daily: true },
  ai_busy: { text: 'Trợ lý AI đang bận. Em thử lại sau ít phút nhé.', tone: 'warn', retry: true },
  ai_timeout: { text: 'Trợ lý AI trả lời chậm quá. Em thử lại nhé.', tone: 'error', retry: true },
  ai_error: { text: 'Trợ lý AI đang gặp lỗi. Em thử lại sau nhé.', tone: 'error', retry: true },
  ai_unavailable: { text: 'Trợ lý AI đang bảo trì. Em quay lại sau nhé.', tone: 'error' },
  limits_unavailable: { text: 'Trợ lý AI đang bảo trì. Em quay lại sau nhé.', tone: 'error' },
  auth_unavailable: { text: 'Chưa kiểm tra được đăng nhập. Em thử lại sau ít phút nhé.', tone: 'error', retry: true },
  invalid_token: { text: 'Phiên đăng nhập không hợp lệ. Em đăng nhập lại nhé.', tone: 'warn', action: 'login' },
  token_expired: { text: 'Phiên đăng nhập đã hết hạn. Em đăng nhập lại nhé.', tone: 'warn', action: 'login' },
  unauthenticated: { text: 'Em cần đăng nhập để dùng Trợ lý AI.', tone: 'info', action: 'login' },
  email_unverified: { text: 'Tài khoản cần xác minh email trước khi dùng Trợ lý AI. Nhờ bố mẹ mở thư xác minh nhé.', tone: 'warn' },
  too_long: { text: 'Câu hỏi dài quá. Em viết ngắn lại (tối đa 500 kí tự) nhé.', tone: 'warn' },
  empty: { text: 'Em hãy viết câu hỏi trước khi gửi nhé.', tone: 'warn' },
  bad_request: { text: 'Yêu cầu chưa đúng. Em thử lại nhé.', tone: 'error', retry: true },
  bad_json: { text: 'Yêu cầu chưa đúng. Em thử lại nhé.', tone: 'error', retry: true },
  too_large: { text: 'Yêu cầu quá lớn. Em viết ngắn lại nhé.', tone: 'warn' },
  unsupported_media_type: { text: 'Yêu cầu chưa đúng. Em thử lại nhé.', tone: 'error' },
  method_not_allowed: { text: 'Trợ lý AI đang gặp lỗi. Em thử lại sau nhé.', tone: 'error' },
  not_found: { text: 'Chưa tìm thấy Trợ lý AI (địa chỉ máy chủ chưa đúng).', tone: 'error' },
  internal: { text: 'Trợ lý AI đang gặp lỗi. Em thử lại sau nhé.', tone: 'error', retry: true },
};

export const AI_ERROR_CODES = Object.freeze(Object.keys(INFO));

function timeOfDay(ms) {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/**
 * @param {string} code
 * @param {{ retryAfter?: number, now?: number }} [opts]
 * @returns {{ code: string, text: string, tone: string, retry: boolean, action: string|null }}
 */
export function aiErrorInfo(code, { retryAfter = 0, now = Date.now() } = {}) {
  const base = INFO[code] || INFO.server;
  let text = base.text;
  if ((code === 'too_fast' || code === 'rate_limited') && retryAfter > 0 && retryAfter < 120) {
    text = `Em hỏi nhanh quá. Đợi ${Math.ceil(retryAfter)} giây rồi hỏi tiếp nhé.`;
  }
  if (base.daily) {
    text = retryAfter > 0
      ? `${text} Lượt mới bắt đầu lúc ${timeOfDay(now + retryAfter * 1000)}. Hẹn gặp lại em nhé!`
      : `${text} Ngày mai em quay lại nhé!`;
  }
  return { code: INFO[code] ? code : 'server', text, tone: base.tone, retry: !!base.retry, action: base.action || null };
}
