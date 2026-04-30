'use client';

import { useState, useId } from 'react';
import { FileText, ChevronRight } from 'lucide-react';
import type { SubItem } from '@/lib/types';
import { SubItemDocument } from './SubItemDocument';
import { SubItemLink } from './SubItemLink';

interface SubItemAccordionProps {
  subItem: SubItem;
}

export function SubItemAccordion({ subItem }: SubItemAccordionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHeaderHovered, setIsHeaderHovered] = useState(false);
  const bodyId = useId();

  if (subItem.type === 'external_link') {
    return <SubItemLink title={subItem.title} url={subItem.url ?? '#'} />;
  }

  const headerBg = isOpen
    ? 'var(--color-bg-subtle)'
    : isHeaderHovered
      ? 'var(--color-bg-subtle)'
      : 'var(--color-bg-default)';

  const headerBorder = isOpen
    ? 'var(--color-border-focus)'
    : isHeaderHovered
      ? 'var(--color-border-strong)'
      : 'var(--color-border-default)';

  return (
    <div className="rounded-md" style={{ border: `1px solid ${headerBorder}` }}>
      {/* Accordion Header */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        onMouseEnter={() => setIsHeaderHovered(true)}
        onMouseLeave={() => setIsHeaderHovered(false)}
        aria-expanded={isOpen}
        aria-controls={bodyId}
        className="flex w-full items-center gap-3 rounded-md px-4 text-left"
        style={{
          height: '44px',
          backgroundColor: headerBg,
          borderRadius: isOpen ? 'var(--radius-md) var(--radius-md) 0 0' : 'var(--radius-md)',
          transition: `background-color var(--duration-fast) var(--ease-out)`,
        }}
      >
        {/* Doc icon */}
        <FileText
          size={16}
          aria-hidden="true"
          style={{ color: 'var(--color-text-tertiary)', flexShrink: 0 }}
        />

        {/* Title */}
        <span
          className="flex-1 truncate text-sm font-medium"
          style={{ color: 'var(--color-text-primary)' }}
        >
          {subItem.title}
        </span>

        {/* Chevron */}
        <ChevronRight
          size={16}
          aria-hidden="true"
          style={{
            color: 'var(--color-text-tertiary)',
            flexShrink: 0,
            transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)',
            transition: `transform var(--duration-normal) var(--ease-spring)`,
          }}
        />
      </button>

      {/* Accordion Body — CSS Grid expand trick */}
      <div
        id={bodyId}
        role="region"
        aria-label={subItem.title}
        style={{
          display: 'grid',
          gridTemplateRows: isOpen ? '1fr' : '0fr',
          transition: `grid-template-rows var(--duration-normal) var(--ease-spring)`,
          border: isOpen ? '0 1px 1px 1px solid var(--color-border-default)' : 'none',
          borderTop: isOpen ? `1px solid var(--color-border-default)` : 'none',
        }}
      >
        <div style={{ overflow: 'hidden' }}>
          <div
            style={{
              padding: '20px',
              backgroundColor: 'var(--color-bg-subtle)',
              borderRadius: '0 0 var(--radius-md) var(--radius-md)',
            }}
          >
            {subItem.content ? (
              <SubItemDocument content={subItem.content} />
            ) : (
              <p
                className="text-sm"
                style={{ color: 'var(--color-text-tertiary)' }}
              >
                Nenhum conteúdo disponível.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
