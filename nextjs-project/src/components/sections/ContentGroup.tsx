import { SubItem } from "@/lib/types";
import { getGroupIcon } from "@/lib/groupIcons";
import { groupNameToSlug, cn } from "@/lib/utils";
import { SubItemAccordion } from "@/components/sections/SubItemAccordion";
import { LinkRow } from "./LinkRow";

interface ContentGroupProps {
  name: string;
  items: SubItem[];
  animationDelay?: number;
  className?: string;
}

export function ContentGroup({
  name,
  items,
  animationDelay = 0,
  className,
}: ContentGroupProps) {
  const anchor = groupNameToSlug(name);
  const Icon = getGroupIcon(name);

  return (
    <section
      id={anchor}
      className={cn("scroll-mt-6", className)}
      style={{
        animation: `group-enter var(--duration-slow) var(--ease-out) ${animationDelay}ms both`,
      }}
      aria-labelledby={`group-heading-${anchor}`}
    >
      {/* Group header */}
      <div className="mb-3 flex items-center gap-2">
        <Icon
          className="size-4 shrink-0 text-[var(--color-text-secondary)]"
          aria-hidden="true"
        />
        <h2
          id={`group-heading-${anchor}`}
          className="text-sm font-semibold text-[var(--color-text-secondary)]"
        >
          {name}
        </h2>
        <span className="ml-auto text-xs tabular-nums text-[var(--color-text-tertiary)]">
          {items.length}
        </span>
      </div>

      {/* Divider below header */}
      <div className="mb-3 border-t border-[var(--color-border-default)]" />

      {/* Items */}
      <div className="space-y-1">
        {items.map((item) =>
          item.type === "external_link" ? (
            <LinkRow key={item.id} item={item} />
          ) : (
            <SubItemAccordion key={item.id} subItem={item} />
          ),
        )}
      </div>
    </section>
  );
}
