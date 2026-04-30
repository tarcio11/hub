'use client';

import Link from 'next/link';
import { ErrorState } from '@/components/ui/ErrorState';

interface SectionErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function SectionError({ reset }: SectionErrorProps) {
  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-4">
        <ErrorState
          message="Seção não encontrada ou erro ao carregar."
          onRetry={reset}
        />
      </div>
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm transition-colors"
        style={{
          color: 'var(--color-text-brand)',
          transitionDuration: 'var(--duration-fast)',
        }}
      >
        ← Voltar ao Hub
      </Link>
    </div>
  );
}
