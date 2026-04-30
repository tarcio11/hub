import { cn } from "@/lib/utils";
import type { SectionStatus } from "@/lib/types";

interface StatusBadgeProps {
  status: SectionStatus;
  className?: string;
}

const statusConfig = {
  active: {
    bg: "var(--color-success-bg)",
    text: "var(--color-success-text)",
    border: "var(--color-success-border)",
    dot: "#10B981",
    label: "ativo",
  },
  inactive: {
    bg: "var(--color-bg-muted)",
    text: "var(--color-text-disabled)",
    border: "var(--color-border-default)",
    dot: "#9CA3AF",
    label: "inativo",
  },
} satisfies Record<
  SectionStatus,
  {
    bg: string;
    text: string;
    border: string;
    dot: string;
    label: string;
  }
>;

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={cn(
        "inline-flex h-5 items-center gap-1.5 rounded-full px-2 text-xs font-medium tracking-wide",
        className,
      )}
      style={{
        backgroundColor: config.bg,
        color: config.text,
        border: `1px solid ${config.border}`,
      }}
    >
      <span
        className="inline-block size-1.5 rounded-full"
        style={{ backgroundColor: config.dot }}
        aria-hidden="true"
      />
      {config.label}
    </span>
  );
}
