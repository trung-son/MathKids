import { Link, useLocation } from 'react-router-dom';
import { AI_USER_DAILY_LIMIT } from './aiConstants.js';

/**
 * Lời mời đăng nhập (khách) hoặc thông báo "chưa bật" – hiện THAY cho ô hỏi đáp.
 * Khách không bao giờ gửi được yêu cầu tới Trợ lý AI (AiContext cũng chặn lại).
 */
export default function AiGate({ reason, compact = false }) {
  const location = useLocation();
  if (reason === 'not_configured') {
    return (
      <div className="notice notice--info" role="note">
        <span aria-hidden="true">🛠️</span>
        <p>Trợ lý AI chưa được bật trên trang này. Các phần tính bằng MathKids (phân tích học tập, bài tập) vẫn dùng được.</p>
      </div>
    );
  }
  return (
    <div className={`ai-gate ${compact ? 'ai-gate--compact' : ''}`} role="note">
      <span className="ai-gate__icon" aria-hidden="true">🔐</span>
      <div className="ai-gate__body">
        <h3>Đăng nhập để hỏi Trợ lý AI</h3>
        <p>
          Trợ lý AI chỉ dùng được khi em đăng nhập tài khoản MathKids (miễn phí) – mỗi ngày tối đa {AI_USER_DAILY_LIMIT} lượt hỏi.
          {!compact && ' Bố mẹ có thể giúp em tạo tài khoản bằng email.'}
        </p>
        <div className="row">
          <Link className="btn btn--accent btn--sm" to="/dang-nhap" state={{ from: location.pathname + location.search }}>Đăng nhập</Link>
          <Link className="btn btn--ghost btn--sm" to="/dang-ky">Tạo tài khoản</Link>
        </div>
      </div>
    </div>
  );
}
