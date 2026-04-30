import { Skeleton } from '@/components/ui/Skeleton';

export function SubItemSkeleton() {
  return (
    <div
      className="flex items-center gap-3 rounded-md border px-4"
      style={{
        height: '44px',
        borderColor: 'var(--color-border-default)',
        backgroundColor: 'var(--color-bg-default)',
      }}
      aria-hidden="true"
    >
      {/* Icon placeholder */}
      <Skeleton className="size-4 shrink-0 rounded-sm" />

      {/* Title placeholder */}
      <Skeleton className="h-3.5 w-48 rounded-sm" />

      {/* Chevron placeholder */}
      <Skeleton className="ml-auto size-4 shrink-0 rounded-sm" />
    </div>
  );
}
