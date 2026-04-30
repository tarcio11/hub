import { Skeleton } from "@/components/ui/Skeleton";
import { SectionCardSkeleton } from "@/components/hub/SectionCardSkeleton";

export default function HubHomeLoading() {
  return (
    <div className="p-8">
      {/* Page Header skeleton */}
      <header className="mb-8">
        <Skeleton className="mb-2 h-6 w-44" />
        <Skeleton className="h-3.5 w-28" />
      </header>

      {/* Section grid skeleton — 6 cards */}
      <div
        className="grid gap-4"
        style={{
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
        }}
        aria-busy="true"
        aria-label="Carregando seções…"
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <SectionCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
