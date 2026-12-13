/** Linh vật MathKids – bạn "Tròn" cầm bảng phép tính. SVG thuần, rất nhẹ. */
export default function Mascot({ size = 180, mood = 'happy', className = '' }) {
  const mouth =
    mood === 'sad'
      ? 'M78 118 Q90 108 102 118'
      : mood === 'wow'
        ? null
        : 'M76 110 Q90 126 104 110';
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 180 180"
      role="img"
      aria-label="Linh vật MathKids"
    >
      {/* bóng */}
      <ellipse cx="90" cy="168" rx="46" ry="7" fill="#26334d" opacity="0.08" />
      {/* thân */}
      <circle cx="90" cy="94" r="62" fill="#4F80FF" />
      <circle cx="90" cy="94" r="62" fill="url(#mk-shine)" />
      {/* tai / ăng-ten */}
      <path d="M90 32 L90 16" stroke="#26334d" strokeWidth="4" strokeLinecap="round" />
      <circle cx="90" cy="13" r="8" fill="#FFB547" />
      {/* má */}
      <circle cx="58" cy="108" r="9" fill="#ff8fb1" opacity="0.55" />
      <circle cx="122" cy="108" r="9" fill="#ff8fb1" opacity="0.55" />
      {/* mắt (chớp mắt nhẹ – tắt khi giảm chuyển động) */}
      <g className="mascot__eyes">
      <ellipse cx="70" cy="86" rx="10" ry="12" fill="#fff" />
      <ellipse cx="110" cy="86" rx="10" ry="12" fill="#fff" />
      <circle cx="72" cy="89" r="6" fill="#26334d" />
      <circle cx="112" cy="89" r="6" fill="#26334d" />
      <circle cx="74" cy="86" r="2" fill="#fff" />
      <circle cx="114" cy="86" r="2" fill="#fff" />
      </g>
      {/* miệng */}
      {mouth ? (
        <path d={mouth} stroke="#26334d" strokeWidth="4" fill="none" strokeLinecap="round" />
      ) : (
        <ellipse cx="90" cy="114" rx="7" ry="9" fill="#26334d" />
      )}
      {/* tay cầm bảng */}
      <g className="mascot__board"><g transform="rotate(-10 146 128)">
        <rect x="120" y="108" width="52" height="40" rx="10" fill="#fff" stroke="#FFB547" strokeWidth="4" />
        <text x="146" y="135" textAnchor="middle" fontFamily="Baloo 2, Nunito, sans-serif" fontWeight="800" fontSize="17" fill="#26334d">
          2+3
        </text>
      </g></g>
      <circle cx="124" cy="132" r="8" fill="#4F80FF" stroke="#3a6af0" strokeWidth="2" />
      <defs>
        <radialGradient id="mk-shine" cx="0.35" cy="0.3" r="0.7">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}
