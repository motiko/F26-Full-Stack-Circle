const ShopLoading = () => (
  <div aria-label="Loading shop" aria-busy="true">
    <div className="relative left-1/2 h-40 w-screen -translate-x-1/2 animate-pulse bg-primary/60" />
    <div className="mx-auto grid w-full max-w-[1076px] grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-5 px-8 py-8">
      {[0, 1, 2, 3].map((index) => (
        <div key={index} className="h-72 animate-pulse rounded-card bg-border" />
      ))}
    </div>
  </div>
);

export default ShopLoading;
