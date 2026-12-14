/**
 * Thông báo lỗi tiếng Việt của API Trợ lý AI MathKids.
 * Website có bảng thông báo riêng (src/domain/ai/errors.js) dựa trên `code`; câu ở đây là bản dự phòng.
 * Không chứa chi tiết kỹ thuật, không nhắc lại dữ liệu người dùng gửi lên.
 */
export const MESSAGES = Object.freeze({
  bad_request: 'Yêu cầu chưa đúng. Em thử lại nhé.',
  bad_json: 'Yêu cầu chưa đúng. Em thử lại nhé.',
  empty: 'Em hãy viết câu hỏi trước khi gửi nhé.',
  too_long: 'Câu hỏi dài quá. Em viết ngắn lại (tối đa 500 kí tự) nhé.',
  too_large: 'Yêu cầu quá lớn.',
  unsupported_media_type: 'Yêu cầu chưa đúng định dạng.',
  method_not_allowed: 'Phương thức không được hỗ trợ.',
  not_found: 'Không tìm thấy địa chỉ này.',
  forbidden_origin: 'Trang web này không được phép dùng Trợ lý AI.',
  unauthenticated: 'Em cần đăng nhập để dùng Trợ lý AI.',
  invalid_token: 'Phiên đăng nhập không hợp lệ. Em đăng nhập lại nhé.',
  token_expired: 'Phiên đăng nhập đã hết hạn. Em đăng nhập lại nhé.',
  email_unverified: 'Tài khoản cần xác minh email trước khi dùng Trợ lý AI.',
  auth_unavailable: 'Chưa kiểm tra được đăng nhập. Em thử lại sau ít phút nhé.',
  too_fast: 'Em hỏi nhanh quá. Đợi vài giây rồi hỏi tiếp nhé.',
  busy: 'Trợ lý đang trả lời câu trước. Em đợi một chút nhé.',
  user_daily_limit: 'Hôm nay em đã dùng hết lượt hỏi Trợ lý AI. Ngày mai em quay lại nhé!',
  global_daily_limit: 'Hôm nay Trợ lý AI đã hết lượt dùng chung. Ngày mai em quay lại nhé!',
  ai_quota_exhausted: 'Hôm nay Trợ lý AI đã hết lượt miễn phí. Ngày mai em quay lại nhé!',
  ai_busy: 'Trợ lý AI đang bận. Em thử lại sau ít phút nhé.',
  ai_timeout: 'Trợ lý AI trả lời chậm quá. Em thử lại nhé.',
  ai_error: 'Trợ lý AI đang gặp lỗi. Em thử lại sau nhé.',
  ai_unavailable: 'Trợ lý AI đang bảo trì. Em quay lại sau nhé.',
  limits_unavailable: 'Trợ lý AI đang bảo trì. Em quay lại sau nhé.',
  internal: 'Có lỗi xảy ra. Em thử lại sau nhé.',
});

export const msg = (code) => MESSAGES[code] || MESSAGES.internal;
