import { Skeleton } from "@/components/ui/Skeleton";
import { SubItemSkeleton } from "@/components/sections/SubItemSkeleton";

function GroupSkeleton({
  itemCount = 3,
  linkCount = 0,
}: {
  itemCount?: number;
  linkCount?: number;
}) {
  return (
    <div>
      {/* Group header */}
      <div className="mb-3 flex items-center gap-2">
        <Skeleton className="size-4 rounded-sm" />
        <Skeleton className="h-3.5 w-28 rounded-sm" />
        <Skeleton className="ml-auto h-3 w-4 rounded-sm" />
      </div>
      <div className="mb-3 border-t border-[var(--color-border-default)]" />

      {/* Doc skeletons */}
      <div className="flex flex-col gap-1.5">
        {Array.from({ length: itemCount }).map((_, i) => (
          <SubItemSkeleton key={i} />
        ))}
        {/* Link row skeletons */}
        {Array.from({ length: linkCount }).map((_, i) => (
          <div
            key={`link-${i}`}
            className="flex h-11 items-center gap-2.5 px-3"
          >
            <Skeleton className="size-3.5 rounded-sm" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-3 w-36 rounded-sm" />
              <Skeleton className="h-2.5 w-24 rounded-sm" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SectionLoading() {
  return (
    <div className="mx-auto max-w-[800px] px-6 py-8">
      {/* Breadcrumb skeleton */}
      <nav
        aria-label="breadcrumb"
        aria-hidden="true"
        className="mb-6 flex items-center gap-2"
      >
        <Skeleton className="h-3 w-12 rounded-sm" />
        <Skeleton className="h-3 w-2 rounded-sm" />
        <Skeleton className="h-3 w-24 rounded-sm" />
      </nav>

      {/* Section header card skeleton */}
      <div className="mb-8 rounded-lg border border-[var(--color-border-default)] bg-[var(--color-bg-default)] p-6">
        <div className="flex items-start gap-3">
          <Skeleton className="mt-1.5 size-3 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-40 rounded-sm" />
              <Skeleton className="h-5 w-14 rounded-full" />
            </div>
            <Skeleton className="h-3.5 w-full max-w-sm rounded-sm" />
            <Skeleton className="h-3.5 w-2/3 rounded-sm" />
          </div>
        </div>
        <div className="my-4 border-t border-[var(--color-border-default)]" />
        <div className="flex gap-4">
          <Skeleton className="h-3 w-24 rounded-sm" />
          <Skeleton className="h-3 w-20 rounded-sm" />
        </div>
      </div>

      {/* Group skeletons */}
      <div className="space-y-10">
        <GroupSkeleton itemCount={3} />
        <GroupSkeleton itemCount={0} linkCount={2} />
        <GroupSkeleton itemCount={0} linkCount={2} />
      </div>
    </div>
  );
}
