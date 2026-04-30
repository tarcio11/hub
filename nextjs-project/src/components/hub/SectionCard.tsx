"use client";

import Link from "next/link";
import { FileText, Link2 } from "lucide-react";
import type { Section } from "@/lib/types";
import { StatusBadge } from "@/components/cms/StatusBadge";

interface SectionCardProps {
  section: Section;
  /** Stagger animation delay index */
  index: number;
}

export function SectionCard({ section, index }: SectionCardProps) {
  const delay = `${index * 50}ms`;
  const hasStats = section.subItemsCount != null;

  return (
    <Link
      href={`/sections/${section.slug}`}
      className="block overflow-hidden rounded-lg border"
      style={{
        backgroundColor: "var(--color-bg-default)",
        borderColor: "var(--color-border-default)",
        boxShadow: "var(--shadow-xs)",
        animation: `card-enter var(--duration-slow) var(--ease-out) ${delay} both`,
        transitionProperty: "box-shadow, transform, border-color",
        transitionDuration: "var(--duration-fast)",
        transitionTimingFunction: "var(--ease-out)",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.boxShadow = "var(--shadow-md)";
        el.style.transform = "translateY(-2px)";
        el.style.borderColor = "var(--color-border-strong)";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.boxShadow = "var(--shadow-xs)";
        el.style.transform = "translateY(0)";
        el.style.borderColor = "var(--color-border-default)";
      }}
      onMouseDown={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.transform = "scale(0.99)";
        el.style.boxShadow = "var(--shadow-xs)";
      }}
      onMouseUp={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.transform = "translateY(-2px)";
        el.style.boxShadow = "var(--shadow-md)";
      }}
      aria-label={`Acessar seção ${section.name}`}
    >
      {/* Accent bar — 4px top strip with section color */}
      <div
        aria-hidden="true"
        style={{ height: "4px", backgroundColor: section.color }}
      />

      {/* Card body */}
      <div className="flex flex-col gap-3 p-5">
        {/* Title row: color dot + section name + status badge */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="shrink-0 rounded-full"
              style={{
                width: "8px",
                height: "8px",
                backgroundColor: section.color,
                display: "inline-block",
              }}
            />
            <h2
              className="truncate text-base font-semibold leading-snug"
              style={{ color: "var(--color-text-primary)" }}
            >
              {section.name}
            </h2>
          </div>
          <StatusBadge status={section.status} />
        </div>

        {/* Description — 2 lines max */}
        <p
          className="line-clamp-2 text-sm leading-relaxed"
          style={{ color: "var(--color-text-secondary)" }}
        >
          {section.description}
        </p>

        {/* Divider + Stats line */}
        {hasStats && (
          <>
            <hr
              className="border-0 border-t"
              style={{ borderColor: "var(--color-border-muted)" }}
              aria-hidden="true"
            />
            <div
              className="flex items-center gap-3 text-xs"
              style={{ color: "var(--color-text-tertiary)" }}
            >
              <span className="flex items-center gap-1.5">
                <FileText size={11} aria-hidden="true" />
                {section.subItemsCount!.documents} docs
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1.5">
                <Link2 size={11} aria-hidden="true" />
                {section.subItemsCount!.links} links
              </span>
            </div>
          </>
        )}
      </div>
    </Link>
  );
}
