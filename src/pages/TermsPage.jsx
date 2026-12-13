import { Link } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader.jsx';

/**
 * Điều khoản sử dụng & Quyền riêng tư – mô tả ĐÚNG cách website đang lưu dữ liệu (đối chiếu với mã nguồn).
 * Đây là thông tin cho học sinh và phụ huynh, không thay thế tư vấn pháp lý.
 */
export default function TermsPage() {
  return (
    <div className="terms" style={{ maxWidth: 820 }}>
      <PageHeader icon="🔒" color="purple" title="Điều khoản & Quyền riêng tư" subtitle="Dành cho học sinh và bố mẹ. Đọc cùng nhau nhé!" />
      <section className="card">
        <h2>1. MathKids là gì?</h2>
        <p>MathKids là website giúp học sinh lớp 2 học Toán theo sách <strong>Toán 2 – Kết nối tri thức với cuộc sống</strong>: học bài, luyện tập, kiểm tra và chơi trò chơi. Câu hỏi luyện tập, kiểm tra và trò chơi được máy tính <strong>tự sinh</strong> để ôn luyện (có nhãn 🧪 “Mẫu”), không phải câu hỏi trong sách giáo khoa.</p>

        <h2>2. MathKids lưu những gì?</h2>
        <ul>
          <li><strong>Khi chưa đăng nhập:</strong> tiến độ học chỉ lưu trong trình duyệt của máy này (LocalStorage). Xoá dữ liệu trình duyệt là mất tiến độ.</li>
          <li><strong>Khi có tài khoản:</strong> email và mật khẩu do dịch vụ Firebase Authentication (của Google) quản lý – MathKids <strong>không</strong> lưu hay xem được mật khẩu. Tiến độ học (bài đã học, câu trả lời đúng/sai, kết quả luyện tập, kiểm tra, trò chơi), tên hiển thị (biệt danh), ảnh đại diện <em>minh hoạ</em> và cài đặt hiển thị được lưu trên máy và trong Cloud Firestore (Google) để đồng bộ giữa các máy.</li>
          <li>Trên máy còn lưu: giao diện sáng/tối, mức phóng to sách, bật/tắt âm thanh trò chơi, mã ngẫu nhiên của thiết bị.</li>
        </ul>

        <h2>3. MathKids KHÔNG thu thập</h2>
        <ul>
          <li>Họ tên thật, ngày sinh, số điện thoại, địa chỉ, tên trường học, ảnh hay giọng nói của trẻ.</li>
          <li>Không có quảng cáo, không dùng công cụ thống kê/theo dõi (analytics), không bán hay chia sẻ dữ liệu.</li>
          <li>Không có bảng xếp hạng công khai: điểm và huy hiệu chỉ hiện với chính em.</li>
        </ul>

        <h2>4. Ai xem được dữ liệu?</h2>
        <p>Mỗi tài khoản chỉ đọc và ghi được dữ liệu của chính mình (được bảo vệ bằng quy tắc bảo mật của Firestore). Người quản lý website có thể xem dữ liệu trong bảng điều khiển Firebase khi cần hỗ trợ kĩ thuật.</p>

        <h2>5. Quyền của em và bố mẹ</h2>
        <ul>
          <li>Xem toàn bộ tiến độ ở trang <Link to="/ho-so">Hồ sơ</Link> và <Link to="/thanh-tich">Thành tích</Link>.</li>
          <li>Đổi biệt danh, ảnh đại diện ở <Link to="/cai-dat">Cài đặt</Link> / <Link to="/ho-so">Hồ sơ</Link>.</li>
          <li>Xoá toàn bộ tiến độ (trên mọi máy của tài khoản) ở <Link to="/cai-dat">Cài đặt</Link>.</li>
          <li>Xoá hẳn tài khoản và dữ liệu trên máy chủ ở trang <Link to="/tai-khoan">Tài khoản</Link>.</li>
        </ul>

        <h2>6. Quy tắc sử dụng</h2>
        <ul>
          <li>Tài khoản nên được bố mẹ hoặc thầy cô tạo và giữ mật khẩu giúp em.</li>
          <li>Không dùng biệt danh có thông tin cá nhân (họ tên đầy đủ, số điện thoại…).</li>
          <li>Nội dung bài học bám theo sách giáo khoa; bản quyền sách giáo khoa thuộc nhà xuất bản.</li>
        </ul>

        <h2>7. Thay đổi</h2>
        <p>Nếu cách lưu dữ liệu thay đổi, trang này sẽ được cập nhật trước. Trang này mô tả cách website hoạt động và không thay thế tư vấn pháp lý.</p>
      </section>
      <div className="row" style={{ marginTop: 16 }}>
        <Link to="/dang-ky" className="btn btn--brand">Quay lại đăng ký</Link>
        <Link to="/" className="btn btn--ghost">Về trang chủ</Link>
      </div>
    </div>
  );
}
