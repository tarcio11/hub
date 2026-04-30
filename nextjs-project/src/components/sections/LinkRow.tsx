"use client";

import { ExternalLink } from "lucide-react";
import { SubItem } from "@/lib/types";
import { extractDomain } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface LinkRowProps {
  item: SubItem;
  className?: string;
}

export function LinkRow({ item, className }: LinkRowProps) {
  const domain = item.url ? extractDomain(item.url) : "";

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group flex min-h-[44px] items-center justify-between gap-3",
        "rounded-md px-3 py-2.5",
        "transition-colors duration-[var(--duration-fast)]",
        "hover:bg-[var(--color-bg-subtle)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-500)] focus-visible:ring-offset-1",
        className,
      )}
    >
      {/* Left: icon + text */}
      <div className="flex min-w-0 items-center gap-2.5">
        <ExternalLink
          className="size-3.5 shrink-0 text-[var(--color-text-tertiary)] transition-colors group-hover:text-[var(--color-text-brand)]"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <span className="block truncate text-sm font-medium text-[var(--color-text-primary)] group-hover:text-[var(--color-text-brand)]">
            {item.title}
          </span>
          {domain && (
            <span className="block truncate text-xs text-[var(--color-text-tertiary)]">
              {domain}
            </span>
          )}
        </div>
      </div>

      {/* Right: trailing icon */}
      <ExternalLink
        className="size-3 shrink-0 text-[var(--color-text-tertiary)] opacity-0 transition-all duration-[var(--duration-fast)] group-hover:translate-x-0.5 group-hover:opacity-60"
        aria-hidden="true"
      />
    </a>
  );
}
