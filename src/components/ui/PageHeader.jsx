export default function PageHeader({ icon, color = 'blue', title, subtitle, children }) {
  return (
    <header className="page-header page-enter">
      {icon && <span className="emoji-tile emoji-tile--lg" data-color={color} aria-hidden="true">{icon}</span>}
      <div className="page-header__text">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children}
    </header>
  );
}
