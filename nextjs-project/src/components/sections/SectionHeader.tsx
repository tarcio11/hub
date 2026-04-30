import { StatusBadge } from "@/components/cms/StatusBadge";
import { Section } from "@/lib/types";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  section: Section;
  docCount: number;
  linkCount: number;
  className?: string;
}

export function SectionHeader({
  section,
  docCount,
  linkCount,
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-[var(--color-border-default)] bg-[var(--color-bg-default)] p-6",
        className,
      )}
      style={{
        animation:
          "section-header-enter var(--duration-slow) var(--ease-out) both",
      }}
    >
      {/* Title row */}
      <div className="flex items-start gap-3">
        {/* Color dot */}
        <div
          className="mt-1.5 size-3 shrink-0 rounded-full"
          style={{ backgroundColor: section.color }}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">
              {section.name}
            </h1>
            <StatusBadge status={section.status} />
          </div>
          {section.description && (
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
              {section.description}
            </p>
          )}
        </div>
      </div>

      {/* Divider */}
      {(docCount > 0 || linkCount > 0) && (
        <>
          <div className="my-4 border-t border-[var(--color-border-default)]" />
          {/* Stats */}
          <div className="flex items-center gap-4 text-xs text-[var(--color-text-tertiary)]">
            {docCount > 0 && (
              <span>
                📄 {docCount} {docCount === 1 ? "documento" : "documentos"}
              </span>
            )}
            {linkCount > 0 && (
              <span>
                🔗 {linkCount} {linkCount === 1 ? "link" : "links"}
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
}
