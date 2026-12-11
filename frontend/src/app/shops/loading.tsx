const ShopsLoading = () => (
  <div role="status" aria-label="Loading shops" className="mt-9 mb-12">
    <span className="sr-only">Loading shops…</span>
    <div aria-hidden="true">
      <div className="mb-5 h-7 w-56 rounded-pill bg-border motion-safe:animate-pulse" />
      <div className="grid grid-cols-2 gap-4 min-[800px]:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="h-44 rounded-card bg-border motion-safe:animate-pulse" />
        ))}
      </div>
    </div>
  </div>
);

export default ShopsLoading;
