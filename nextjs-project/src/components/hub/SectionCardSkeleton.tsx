import { Skeleton } from '@/components/ui/Skeleton';

export function SectionCardSkeleton() {
  return (
    <div
      className="min-h-36 overflow-hidden rounded-lg border bg-white"
      style={{
        borderColor: 'var(--color-border-default)',
        boxShadow: 'var(--shadow-sm)',
      }}
      aria-hidden="true"
    >
      {/* Color bar */}
      <Skeleton className="h-1 w-full rounded-none" />

      {/* Body */}
      <div className="flex flex-col gap-4 p-5">
        <div>
          {/* Title row */}
          <div className="mb-2 flex items-center gap-2">
            <Skeleton className="size-2 rounded-full" />
            <Skeleton className="h-3.5 w-36" />
          </div>
          {/* Description lines */}
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-3/5" />
          </div>
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-between border-t pt-3"
          style={{ borderColor: 'var(--color-border-muted)' }}
        >
          <Skeleton className="h-2.5 w-20" />
          <Skeleton className="h-5 w-14 rounded-full" />
        </div>
      </div>
    </div>
  );
}
