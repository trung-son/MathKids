import { Link } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader.jsx';
import { useProgress } from '../context/ProgressContext.jsx';
import AvatarPicker, { AvatarFace } from '../components/account/AvatarPicker.jsx';
import Mascot from '../components/illustrations/Mascot.jsx';

/** Trang chào mừng sau khi tạo tài khoản: chọn ảnh đại diện minh hoạ, giới thiệu nhanh, bắt đầu học. */
export default function WelcomePage() {
  const { state, resumeLessonId } = useProgress();
  const name = state.profile.name.trim();
  return (
    <div className="stack" style={{ maxWidth: 820 }}>
      <PageHeader icon="🎉" color="orange" title={`Chào mừng ${name || 'em'} đến với MathKids!`} subtitle="Tài khoản đã sẵn sàng. Tiến độ của em sẽ được lưu và đồng bộ trên mọi máy." />
      <section className="card profile-hero">
        <AvatarFace size={96} className="profile-hero__face" />
        <div style={{ flex: 1, minWidth: 220 }}>
          <h2 style={{ marginBottom: 6 }}>Chọn ảnh đại diện của em</h2>
          <p className="small">Chọn một bạn thú hoặc hình em thích. Em có thể đổi lại bất cứ lúc nào ở trang Hồ sơ.</p>
        </div>
        <Mascot size={110} />
      </section>
      <section className="card"><AvatarPicker /></section>
      <section className="card">
        <h2>Em có thể làm gì?</h2>
        <div className="welcome-tour stagger">
          <Link to={resumeLessonId ? `/kien-thuc/${resumeLessonId}` : '/kien-thuc'}><span aria-hidden="true">📚</span><strong>Học bài</strong><small className="muted">75 bài theo sách Toán 2, mỗi bài 8 phần.</small></Link>
          <Link to="/tro-choi"><span aria-hidden="true">🎮</span><strong>Chơi trò chơi</strong><small className="muted">8 trò chơi luyện Toán, đạt sao mở màn mới.</small></Link>
          <Link to="/thanh-tich"><span aria-hidden="true">🏆</span><strong>Sưu tầm huy hiệu</strong><small className="muted">Nhận XP, lên cấp, làm nhiệm vụ mỗi ngày.</small></Link>
        </div>
      </section>
      <div className="row">
        <Link to={resumeLessonId ? `/kien-thuc/${resumeLessonId}` : '/kien-thuc'} className="btn btn--brand btn--lg">Bắt đầu học 🚀</Link>
        <Link to="/tai-khoan" className="btn btn--ghost">Xem tài khoản</Link>
      </div>
    </div>
  );
}
