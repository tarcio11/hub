import { Skeleton } from "@/components/ui/Skeleton";

export function SearchResultSkeleton() {
  return (
    <div
      className="flex items-start gap-3 px-4 py-3"
      style={{ borderBottom: "1px solid var(--color-border-muted)" }}
      aria-hidden="true"
    >
      {/* Icon placeholder */}
      <Skeleton className="mt-0.5 size-4 shrink-0 rounded-sm" />

      {/* Content */}
      <div className="min-w-0 flex-1 space-y-2">
        {/* Title */}
        <Skeleton className="h-3.5 w-3/5 rounded-sm" />
        {/* Snippet line 1 */}
        <Skeleton className="h-3 w-full rounded-sm" />
        {/* Snippet line 2 */}
        <Skeleton className="h-3 w-4/5 rounded-sm" />
        {/* Badges */}
        <div className="flex gap-1.5 pt-0.5">
          <Skeleton className="h-4 w-16 rounded-sm" />
          <Skeleton className="h-4 w-12 rounded-sm" />
        </div>
      </div>
    </div>
  );
}

export function SearchResultsSkeletonList({ count = 4 }: { count?: number }) {
  return (
    <div
      className="overflow-hidden rounded-lg border"
      style={{ borderColor: "var(--color-border-default)" }}
      role="status"
      aria-label="Carregando resultados..."
    >
      {Array.from({ length: count }).map((_, i) => (
        <SearchResultSkeleton key={i} />
      ))}
    </div>
  );
}
