'use client';

import Link from 'next/link';
import type { Section } from '@/lib/types';
import { StatusBadge } from '@/components/cms/StatusBadge';

interface SectionCardProps {
  section: Section;
  /** Stagger animation delay index */
  index: number;
}

export function SectionCard({ section, index }: SectionCardProps) {
  const delay = `${index * 40}ms`;

  return (
    <Link
      href={`/sections/${section.slug}`}
      className="group block min-h-36 overflow-hidden rounded-lg border bg-white transition"
      style={{
        borderColor: 'var(--color-border-default)',
        boxShadow: 'var(--shadow-sm)',
        /* stagger entrance */
        animation: `card-enter var(--duration-normal) var(--ease-out) ${delay} both`,
        transitionProperty: 'box-shadow, transform',
        transitionDuration: 'var(--duration-fast)',
        transitionTimingFunction: 'var(--ease-out)',
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.boxShadow = 'var(--shadow-md)';
        el.style.transform = 'translateY(-1px)';
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.boxShadow = 'var(--shadow-sm)';
        el.style.transform = 'translateY(0)';
      }}
      onMouseDown={(e) => {
        (e.currentTarget as HTMLElement).style.transform = 'scale(0.99)';
      }}
      onMouseUp={(e) => {
        (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)';
      }}
      aria-label={`${section.name} — ${section.subItemCount} ${section.subItemCount === 1 ? 'item' : 'itens'}`}
    >
      {/* Color bar — 4px top border using section color */}
      <div
        className="h-1 w-full"
        style={{ backgroundColor: section.color }}
        aria-hidden="true"
      />

      {/* Card body */}
      <div className="flex flex-col gap-4 p-5">
        <div>
          {/* Title row: color dot + name */}
          <div className="mb-1.5 flex items-center gap-2">
            <span
              className="inline-block size-2 shrink-0 rounded-full"
              style={{ backgroundColor: section.color }}
              aria-hidden="true"
            />
            <h2
              className="text-sm font-semibold leading-snug"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {section.name}
            </h2>
          </div>

          {/* Description — 2 lines max */}
          <p
            className="line-clamp-2 text-xs leading-relaxed"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {section.description}
          </p>
        </div>

        {/* Footer: sub-item count + status badge */}
        <div
          className="flex items-center justify-between border-t pt-3"
          style={{ borderColor: 'var(--color-border-muted)' }}
        >
          <span
            className="text-xs"
            style={{ color: 'var(--color-text-tertiary)' }}
          >
            {section.subItemCount}{' '}
            {section.subItemCount === 1 ? 'item' : 'itens'}
          </span>
          <StatusBadge status={section.status} />
        </div>
      </div>
    </Link>
  );
}
