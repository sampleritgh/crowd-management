// Grey placeholder shaped like the Overview page, shown while the first data is loading
const block = 'animate-pulse rounded bg-gray-200';

export default function OverviewSkeleton() {
  return (
    <div role="status" aria-label="Loading analytics" className="space-y-4">
      <div className={`${block} h-5 w-28`} />
      <div className="grid gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="bg-white rounded-md p-4 grid grid-cols-2 gap-6">
          {[0, 1].map((i) => (
            <div key={i} className="space-y-3">
              <div className={`${block} h-4 w-32`} />
              <div className={`${block} h-7 w-20`} />
              <div className={`${block} h-3 w-40`} />
            </div>
          ))}
        </div>
        <div className="bg-white rounded-md p-4 space-y-3">
          <div className={`${block} h-4 w-28`} />
          <div className={`${block} h-7 w-32`} />
          <div className={`${block} h-3 w-36`} />
        </div>
      </div>
      <div className="bg-white rounded-md p-4">
        <div className={`${block} h-4 w-36 mb-4`} />
        <div className={`${block} h-56 w-full`} />
      </div>
      <span className="sr-only">Loading analytics…</span>
    </div>
  );
}
