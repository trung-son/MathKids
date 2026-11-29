export default function SearchInput({ value, onChange, placeholder = 'Tìm kiếm…', label = 'Tìm kiếm' }) {
  return (
    <div className="search">
      <span className="search__icon" aria-hidden="true">🔍</span>
      <input
        type="search"
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
      />
      {value && (
        <button type="button" className="search__clear" onClick={() => onChange('')} aria-label="Xoá tìm kiếm">
          ✕
        </button>
      )}
    </div>
  );
}
