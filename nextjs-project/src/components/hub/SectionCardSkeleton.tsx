import { Skeleton } from "@/components/ui/Skeleton";

export function SectionCardSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-lg border"
      style={{
        backgroundColor: "var(--color-bg-default)",
        borderColor: "var(--color-border-default)",
        boxShadow: "var(--shadow-xs)",
      }}
      aria-hidden="true"
    >
      {/* Accent bar */}
      <Skeleton className="h-1 w-full rounded-none" />

      {/* Card body */}
      <div className="flex flex-col gap-3 p-5">
        {/* Title row: dot + title + badge */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Skeleton className="size-2 shrink-0 rounded-full" />
            <Skeleton className="h-3.5 w-36" />
          </div>
          <Skeleton className="h-5 w-14 rounded-full" />
        </div>

        {/* Description lines */}
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
        </div>

        {/* Divider + stats */}
        <hr
          className="border-0 border-t"
          style={{ borderColor: "var(--color-border-muted)" }}
        />
        <div className="flex items-center gap-3">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
    </div>
  );
}
