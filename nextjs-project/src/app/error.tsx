'use client';

import { useEffect } from 'react';
import { AlertCircle } from 'lucide-react';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error('[app/error]', error);
  }, [error]);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 p-8">
      <div
        className="flex size-16 items-center justify-center rounded-full"
        style={{ backgroundColor: 'var(--color-error-bg)' }}
        aria-hidden="true"
      >
        <AlertCircle
          size={32}
          style={{ color: 'var(--color-error-text)' }}
        />
      </div>
      <div className="text-center">
        <h1
          className="mb-2 text-lg font-semibold"
          style={{ color: 'var(--color-text-primary)' }}
        >
          Algo deu errado
        </h1>
        <p
          className="max-w-sm text-sm"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          {error.message || 'Ocorreu um erro inesperado. Tente recarregar a página.'}
        </p>
      </div>
      <button
        onClick={reset}
        className="inline-flex h-8 items-center rounded-md px-4 text-sm font-medium transition-colors"
        style={{
          backgroundColor: 'var(--color-brand-500)',
          color: 'var(--color-text-inverse)',
          transitionDuration: 'var(--duration-fast)',
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.backgroundColor =
            'var(--color-brand-600)';
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.backgroundColor =
            'var(--color-brand-500)';
        }}
      >
        Tentar novamente
      </button>
    </div>
  );
}
