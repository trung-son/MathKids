import { Link } from 'react-router-dom';
import Mascot from '../components/illustrations/Mascot.jsx';

export default function NotFoundPage({ message = 'Trang em tìm không tồn tại.' }) {
  return (
    <div className="notfound page-enter">
      <div className="notfound__num" aria-hidden="true"><span>4</span><span>0</span><span>4</span></div>
      <Mascot size={140} mood="wow" />
      <h1>Ối! Lạc đường rồi</h1>
      <p className="muted">{message}</p>
      <div className="row" style={{ justifyContent: 'center' }}>
        <Link to="/" className="btn btn--brand">Về trang chủ 🏠</Link>
        <Link to="/kien-thuc" className="btn btn--ghost">📚 Học bài</Link>
      </div>
    </div>
  );
}
