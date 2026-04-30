import { Skeleton } from '@/components/ui/Skeleton';
import { SubItemSkeleton } from '@/components/sections/SubItemSkeleton';

export default function SectionLoading() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      {/* Breadcrumb skeleton */}
      <nav aria-label="breadcrumb" aria-hidden="true" className="mb-6 flex items-center gap-2">
        <Skeleton className="h-3 w-12 rounded-sm" />
        <Skeleton className="h-3 w-2 rounded-sm" />
        <Skeleton className="h-3 w-24 rounded-sm" />
      </nav>

      {/* Section header skeleton */}
      <div className="mb-8">
        <div className="mb-3 flex items-center gap-3">
          {/* Color dot */}
          <Skeleton className="size-2.5 shrink-0 rounded-full" />
          {/* Title */}
          <Skeleton className="h-6 w-40 rounded-sm" />
          {/* Status badge */}
          <Skeleton className="h-5 w-14 rounded-full" />
        </div>
        {/* Description */}
        <Skeleton className="mb-1.5 h-3.5 w-full max-w-lg rounded-sm" />
        <Skeleton className="h-3.5 w-3/4 max-w-md rounded-sm" />
      </div>

      {/* Sub-item skeletons */}
      <div className="flex flex-col gap-2">
        <SubItemSkeleton />
        <SubItemSkeleton />
        <SubItemSkeleton />
        <SubItemSkeleton />
      </div>
    </div>
  );
}
