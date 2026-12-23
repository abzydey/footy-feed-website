/** Base pulse block — compose into shapes below rather than using directly on pages. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse bg-white/10 rounded ${className}`} />;
}

/** Mimics a list of EventCard rows (byline, headline, two body lines). */
export function FeedSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="border-b border-white/10 py-5 space-y-2">
          <div className="flex items-center justify-between">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-8" />
          </div>
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-2/3" />
        </div>
      ))}
    </div>
  );
}

/** Mimics the Teams directory / squad grid of tiles. */
export function TileGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-xl bg-surface border border-white/10 p-4 h-20 flex items-center justify-center">
          <Skeleton className="h-5 w-16" />
        </div>
      ))}
    </div>
  );
}

/** Mimics Games list / search result rows. */
export function RowListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="border-b border-white/10 py-5 space-y-2">
          <div className="flex items-center justify-between">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-16" />
          </div>
          <Skeleton className="h-6 w-2/3" />
        </div>
      ))}
    </div>
  );
}

/** A month of signings: heading, then a card of rows the height of TransferRow. */
export function TransferListSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div aria-hidden="true">
      <Skeleton className="h-6 w-40 mb-2.5" />
      <div className="rounded-[22px] bg-surface border border-white/[.07] px-4 py-1">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className={`flex h-[62px] items-center gap-3 ${i > 0 ? "border-t border-white/[.05]" : ""}`}>
            <Skeleton className="h-8 w-8 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-1/2" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** A stack of cards, each `height` tall (a Tailwind class). */
export function CardListSkeleton({ count = 4, height }: { count?: number; height: string }) {
  return (
    <div className="space-y-3" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`rounded-[22px] bg-surface border border-white/[.07] animate-pulse ${height}`} />
      ))}
    </div>
  );
}
