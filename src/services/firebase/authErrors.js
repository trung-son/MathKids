/**
 * Thông báo lỗi tiếng Việt, thân thiện với học sinh lớp 2 (và phụ huynh) cho Firebase Auth / đồng bộ.
 * Hàm thuần – có kiểm thử (scripts/tests/authErrors.test.mjs).
 */
const AUTH = {
  'auth/email-already-in-use': 'Email này đã có tài khoản rồi. Em hãy chọn "Đăng nhập" nhé.',
  'auth/invalid-email': 'Email chưa đúng dạng. Ví dụ đúng: ten.cua.em@gmail.com',
  'auth/missing-email': 'Em hãy nhập email nhé.',
  'auth/missing-password': 'Em hãy nhập mật khẩu nhé.',
  'auth/weak-password': 'Mật khẩu cần có ít nhất 6 ký tự.',
  'auth/password-does-not-meet-requirements': 'Mật khẩu chưa đủ mạnh. Em thử mật khẩu dài hơn, có cả chữ và số nhé.',
  'auth/invalid-credential': 'Email hoặc mật khẩu chưa đúng. Em kiểm tra lại nhé.',
  'auth/invalid-login-credentials': 'Email hoặc mật khẩu chưa đúng. Em kiểm tra lại nhé.',
  'auth/wrong-password': 'Email hoặc mật khẩu chưa đúng. Em kiểm tra lại nhé.',
  'auth/user-not-found': 'Email hoặc mật khẩu chưa đúng. Em kiểm tra lại nhé.',
  'auth/user-disabled': 'Tài khoản này đang bị khoá. Em nhờ bố mẹ hoặc thầy cô giúp nhé.',
  'auth/too-many-requests': 'Em đã thử nhiều lần quá. Hãy nghỉ một chút rồi thử lại sau vài phút nhé.',
  'auth/network-request-failed': 'Không kết nối được Internet. Em kiểm tra mạng rồi thử lại nhé.',
  'auth/operation-not-allowed': 'Chức năng đăng nhập bằng email chưa được bật. Em nhờ người quản lý website giúp nhé.',
  'auth/requires-recent-login': 'Em cần đăng nhập lại để làm việc này.',
  'auth/user-token-expired': 'Phiên đăng nhập đã hết hạn. Em đăng nhập lại nhé.',
  'auth/internal-error': 'Máy chủ đang bận. Em thử lại sau ít phút nhé.',
  'auth/quota-exceeded': 'Máy chủ đang quá tải. Em thử lại sau nhé.',
  'auth/unauthorized-continue-uri': 'Địa chỉ website chưa được cho phép trong Firebase. Em nhờ người quản lý website giúp nhé.',
  'not-configured': 'Chức năng tài khoản chưa được cài đặt trên website này. Em vẫn học bình thường được nhé.',
};

export function authErrorMessage(e) {
  const code = typeof e === 'string' ? e : e?.code;
  if (code && AUTH[code]) return AUTH[code];
  const msg = String(e?.message || '');
  if (/INVALID_LOGIN_CREDENTIALS/.test(msg)) return AUTH['auth/invalid-credential'];
  if (/network|Failed to fetch/i.test(msg)) return AUTH['auth/network-request-failed'];
  return 'Có lỗi xảy ra. Em thử lại nhé!';
}

/** Kiểm tra form trước khi gửi (không gửi lên máy chủ khi biết chắc là sai). Trả về thông báo lỗi hoặc null. */
export function validateEmail(email) {
  const v = String(email || '').trim();
  if (!v) return AUTH['auth/missing-email'];
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return AUTH['auth/invalid-email'];
  return null;
}
export function validateNewPassword(pw, confirm) {
  if (!pw) return AUTH['auth/missing-password'];
  if (pw.length < 6) return AUTH['auth/weak-password'];
  if (pw.length > 128) return 'Mật khẩu dài quá (tối đa 128 ký tự).';
  if (confirm !== undefined && pw !== confirm) return 'Hai mật khẩu chưa giống nhau. Em nhập lại nhé.';
  return null;
}

/** Trạng thái đồng bộ → lời nhắn ngắn cho giao diện. */
export function syncStatusText(s) {
  switch (s?.state) {
    case 'syncing': return { icon: '🔄', short: 'Đang lưu…', long: 'Đang đồng bộ tiến độ với tài khoản…', tone: 'info' };
    case 'synced': return { icon: '☁️', short: 'Đã lưu', long: 'Tiến độ đã được lưu lên tài khoản.', tone: 'ok' };
    case 'pending': return { icon: '⏳', short: 'Chờ lưu', long: 'Có thay đổi mới, sẽ được lưu lên tài khoản trong giây lát.', tone: 'info' };
    case 'offline':
      if (s?.error?.code === 'server-unreachable') return { icon: '📴', short: 'Chưa kết nối', long: 'Chưa kết nối được máy chủ dữ liệu. Tiến độ vẫn được lưu trên máy này và sẽ tự đồng bộ khi kết nối được.', tone: 'warn' };
      return { icon: '📴', short: 'Mất mạng', long: 'Đang mất kết nối Internet. Tiến độ vẫn được lưu trên máy này và sẽ tự đồng bộ khi có mạng.', tone: 'warn' };
    case 'blocked': return { icon: '⛔', short: 'Tạm dừng', long: 'Dữ liệu trên máy chủ thuộc phiên bản MathKids mới hơn. Em hãy tải lại trang để cập nhật website.', tone: 'error' };
    case 'error': {
      const code = s?.error?.code;
      const why = code === 'permission-denied' || code === 'no-database'
        ? 'Máy chủ dữ liệu chưa sẵn sàng (cơ sở dữ liệu hoặc quy tắc bảo mật chưa được cài).'
        : code === 'unauthenticated' ? 'Phiên đăng nhập đã hết hạn, em hãy đăng nhập lại.'
          : code === 'quota' ? 'Máy chủ đang quá tải.'
            : 'Chưa đồng bộ được.';
      return { icon: '⚠️', short: 'Chưa lưu được', long: `${why} Tiến độ vẫn được lưu trên máy này, website sẽ tự thử lại.`, tone: 'error' };
    }
    default: return { icon: '☁️', short: 'Tài khoản', long: 'Đang chuẩn bị đồng bộ…', tone: 'info' };
  }
}
