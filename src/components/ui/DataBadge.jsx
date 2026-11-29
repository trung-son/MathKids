/** Nhãn phân biệt dữ liệu chính thức (SGK) và dữ liệu mẫu. */
export function SampleBadge({ text = 'Dữ liệu mẫu' }) {
  return (
    <span className="badge badge--sample" title="Dữ liệu minh hoạ, chưa phải nội dung SGK chính thức">
      🧪 {text}
    </span>
  );
}

export function OfficialBadge({ text = 'Theo SGK' }) {
  return (
    <span className="badge badge--official" title="Đã đối chiếu với SGK Toán 2 – Kết nối tri thức với cuộc sống">
      ✅ {text}
    </span>
  );
}

export function SampleNotice({ children }) {
  return (
    <div className="notice" role="note">
      <span aria-hidden="true">🧪</span>
      <p>{children}</p>
    </div>
  );
}
