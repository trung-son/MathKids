import { Link } from 'react-router-dom';
import Mascot from '../components/illustrations/Mascot.jsx';

export default function NotFoundPage({ message = 'Trang em tìm không tồn tại.' }) {
  return (
    <div className="state page-enter">
      <Mascot size={150} mood="wow" />
      <h2>Ối! Lạc đường rồi</h2>
      <p>{message}</p>
      <Link to="/" className="btn">Về trang chủ 🏠</Link>
    </div>
  );
}
