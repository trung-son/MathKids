/** Khung chờ khi trang đang được tải (lazy) – thay cho màn hình trắng. */
export default function PageSkeleton() {
  return (
    <div className="skeleton-page" role="status" aria-label="Đang tải trang…">
      <div className="skeleton skeleton-page__head" />
      <div className="skeleton-page__grid">
        {[0, 1, 2].map((i) => <div key={i} className="skeleton skeleton-page__card" />)}
      </div>
      <span className="sr-only">Đang tải trang…</span>
    </div>
  );
}
