'use client';

import { ExternalLink } from 'lucide-react';
import { useState } from 'react';

interface SubItemLinkProps {
  title: string;
  url: string;
}

export function SubItemLink({ title, url }: SubItemLinkProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 rounded-md border px-4 py-3 transition-colors"
      style={{
        backgroundColor: isHovered ? 'var(--color-brand-50)' : 'var(--color-bg-default)',
        borderColor: isHovered ? 'var(--color-brand-200)' : 'var(--color-border-default)',
        transitionDuration: 'var(--duration-fast)',
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <ExternalLink
        size={16}
        aria-hidden="true"
        style={{
          color: 'var(--color-text-brand)',
          transform: isHovered ? 'translateX(2px)' : 'translateX(0)',
          transition: `transform var(--duration-fast) var(--ease-out)`,
          flexShrink: 0,
        }}
      />
      <span
        className="text-sm font-medium"
        style={{ color: 'var(--color-text-primary)' }}
      >
        {title}
      </span>
      <span
        className="ml-auto truncate max-w-48 text-xs hidden sm:block"
        style={{ color: 'var(--color-text-tertiary)' }}
      >
        {url}
      </span>
    </a>
  );
}
