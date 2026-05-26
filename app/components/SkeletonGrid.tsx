export default function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="skeleton-grid container" style={{ marginTop: '1rem' }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton" />
      ))}
    </div>
  );
}
