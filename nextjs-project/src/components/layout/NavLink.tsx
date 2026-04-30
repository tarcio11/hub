"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { groupNameToSlug } from "@/lib/utils";
import { getGroupIcon } from "@/lib/groupIcons";
import { useSectionStore } from "@/stores/sectionStore";
import type { Section } from "@/lib/types";

interface NavLinkProps {
  section: Section;
}

export function NavLink({ section }: NavLinkProps) {
  const pathname = usePathname();
  const isActive = pathname === `/sections/${section.slug}`;
  const { currentSectionSlug, currentSectionGroups } = useSectionStore();

  const showGroups =
    isActive &&
    currentSectionSlug === section.slug &&
    currentSectionGroups.length > 0;

  function scrollToGroup(anchor: string) {
    const el = document.getElementById(anchor);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div>
      <Link
        href={`/sections/${section.slug}`}
        className={cn(
          "group flex h-8 w-full items-center gap-2 rounded-md px-3 text-xs font-medium transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-500)]",
        )}
        style={{
          backgroundColor: isActive
            ? "var(--color-sidebar-bg-active)"
            : "transparent",
          color: isActive
            ? "var(--color-sidebar-text-primary)"
            : "var(--color-sidebar-text-secondary)",
          transitionDuration: "var(--duration-fast)",
          transitionTimingFunction: "var(--ease-in-out)",
        }}
        onMouseEnter={(e) => {
          if (!isActive) {
            const el = e.currentTarget as HTMLElement;
            el.style.backgroundColor = "var(--color-sidebar-bg-hover)";
            el.style.color = "var(--color-sidebar-text-primary)";
          }
        }}
        onMouseLeave={(e) => {
          if (!isActive) {
            const el = e.currentTarget as HTMLElement;
            el.style.backgroundColor = "transparent";
            el.style.color = "var(--color-sidebar-text-secondary)";
          }
        }}
        aria-current={isActive ? "page" : undefined}
      >
        <span
          className="inline-block size-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: section.color }}
          aria-hidden="true"
        />
        <span className="flex-1 truncate">{section.name}</span>
      </Link>

      {/* Contextual group anchors — visible only when this section is active */}
      {showGroups && (
        <div
          className="mt-0.5 ml-5 space-y-0.5"
          role="list"
          aria-label={`Grupos de ${section.name}`}
        >
          {currentSectionGroups.map((group) => {
            const Icon = getGroupIcon(group.name);
            const anchor = groupNameToSlug(group.name);
            return (
              <button
                key={anchor}
                role="listitem"
                onClick={() => scrollToGroup(anchor)}
                className={cn(
                  "flex h-7 w-full items-center gap-2 rounded-md px-2 text-xs",
                  "transition-colors duration-[var(--duration-fast)]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-500)]",
                )}
                style={{
                  color: "var(--color-sidebar-text-secondary)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor =
                    "var(--color-sidebar-bg-hover)";
                  (e.currentTarget as HTMLElement).style.color =
                    "var(--color-sidebar-text-primary)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor =
                    "transparent";
                  (e.currentTarget as HTMLElement).style.color =
                    "var(--color-sidebar-text-secondary)";
                }}
              >
                <Icon
                  className="size-3 shrink-0 opacity-70"
                  aria-hidden="true"
                />
                <span className="flex-1 truncate">{group.name}</span>
                <span className="tabular-nums opacity-50">{group.count}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface NavCmsLinkProps {
  label: string;
  href: string;
  icon: React.ReactNode;
}

export function NavCmsLink({ label, href, icon }: NavCmsLinkProps) {
  const pathname = usePathname();
  const isActive = pathname.startsWith(href);

  return (
    <Link
      href={href}
      className="flex h-8 w-full items-center gap-2 rounded-md px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-500)]"
      style={{
        backgroundColor: isActive
          ? "var(--color-sidebar-bg-active)"
          : "transparent",
        color: isActive
          ? "var(--color-sidebar-text-primary)"
          : "var(--color-sidebar-text-secondary)",
        transitionDuration: "var(--duration-fast)",
        transitionTimingFunction: "var(--ease-in-out)",
      }}
      onMouseEnter={(e) => {
        if (!isActive) {
          const el = e.currentTarget as HTMLElement;
          el.style.backgroundColor = "var(--color-sidebar-bg-hover)";
          el.style.color = "var(--color-sidebar-text-primary)";
        }
      }}
      onMouseLeave={(e) => {
        if (!isActive) {
          const el = e.currentTarget as HTMLElement;
          el.style.backgroundColor = "transparent";
          el.style.color = "var(--color-sidebar-text-secondary)";
        }
      }}
      aria-current={isActive ? "page" : undefined}
    >
      <span className="shrink-0" aria-hidden="true">
        {icon}
      </span>
      <span>{label}</span>
    </Link>
  );
}
