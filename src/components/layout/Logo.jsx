import { Link } from 'react-router-dom';

export default function Logo({ className = '' }) {
  return (
    <Link to="/" className={`logo ${className}`} aria-label="MathKids – về trang chủ">
      <span className="logo__mark" aria-hidden="true">M</span>
      <span className="logo__text">
        Math<span>Kids</span>
      </span>
    </Link>
  );
}
