import { type LucideIcon } from 'lucide-react';
import Link from 'next/link';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  ctaLabel,
  ctaHref,
}: EmptyStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center py-16 text-center"
      role="status"
      aria-label={title}
    >
      <Icon
        size={48}
        strokeWidth={1.5}
        style={{ color: 'var(--color-text-tertiary)' }}
        className="mb-4"
        aria-hidden="true"
      />
      <h2
        className="mb-2 text-lg font-semibold"
        style={{ color: 'var(--color-text-primary)' }}
      >
        {title}
      </h2>
      {description && (
        <p
          className="max-w-xs text-sm"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {description}
        </p>
      )}
      {ctaLabel && ctaHref && (
        <Link
          href={ctaHref}
          className="mt-6 inline-flex h-8 items-center rounded-md border px-3 text-sm font-medium transition-[background-color,border-color] duration-[var(--duration-fast)] bg-[var(--color-bg-default)] border-[var(--color-border-default)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)] hover:border-[var(--color-border-strong)]"
        >
          {ctaLabel}
        </Link>
      )}
    </div>
  );
}
