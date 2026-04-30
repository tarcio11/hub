'use client';

import { AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  message = 'Não foi possível carregar as seções',
  onRetry,
}: ErrorStateProps) {
  const router = useRouter();

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
    } else {
      router.refresh();
    }
  };

  return (
    <div
      className="flex items-center gap-3 rounded-md border px-4 py-3"
      role="alert"
      aria-live="polite"
      style={{
        backgroundColor: 'var(--color-error-bg)',
        borderColor: 'var(--color-error-border)',
        borderLeftWidth: '4px',
      }}
    >
      <AlertCircle
        size={20}
        aria-hidden="true"
        style={{ color: 'var(--color-error-text)', flexShrink: 0 }}
      />
      <p
        className="flex-1 text-sm font-medium"
        style={{ color: 'var(--color-error-text)' }}
      >
        {message}
      </p>
      <button
        onClick={handleRetry}
        className="ml-auto rounded-md px-3 py-1 text-sm font-medium transition-colors"
        style={{
          color: 'var(--color-error-text)',
          transitionDuration: 'var(--duration-fast)',
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.backgroundColor =
            'rgba(153, 27, 27, 0.08)';
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
        }}
      >
        Tentar novamente
      </button>
    </div>
  );
}
