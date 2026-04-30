import type { Metadata } from 'next';
import { getActiveSections } from '@/lib/data';
import { SectionGrid } from '@/components/hub/SectionGrid';
import { ErrorState } from '@/components/ui/ErrorState';

export const metadata: Metadata = {
  title: 'Knowledge Hub | Team Hub',
  description: 'Visão geral de todas as seções do Knowledge Hub.',
};

export default async function HubHomePage() {
  let sections: Awaited<ReturnType<typeof getActiveSections>> = [];
  let fetchError = false;

  try {
    sections = await getActiveSections();
  } catch {
    fetchError = true;
  }

  const activeSectionCount = sections.length;

  return (
    <div className="p-8">
      {/* Page Header */}
      <header className="mb-8">
        <h1
          className="mb-1 text-2xl font-bold leading-tight tracking-tight"
          style={{ color: 'var(--color-text-primary)' }}
        >
          Knowledge Hub
        </h1>
        <p
          className="text-sm"
          style={{ color: 'var(--color-text-secondary)' }}
          aria-live="polite"
        >
          {fetchError
            ? 'Erro ao carregar seções'
            : `${activeSectionCount} ${activeSectionCount === 1 ? 'seção ativa' : 'seções ativas'}`}
        </p>
      </header>

      {/* Error state */}
      {fetchError && (
        <div className="mb-6">
          <ErrorState message="Não foi possível carregar as seções" />
        </div>
      )}

      {/* Section grid */}
      {!fetchError && <SectionGrid sections={sections} />}
    </div>
  );
}

