import { BookOpen } from 'lucide-react';
import { SectionCard } from './SectionCard';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Section } from '@/lib/types';

interface SectionGridProps {
  sections: Section[];
}

export function SectionGrid({ sections }: SectionGridProps) {
  if (sections.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Nenhuma seção disponível"
        description="As seções do Knowledge Hub aparecerão aqui quando estiverem ativas."
        ctaLabel="Ir para o CMS"
        ctaHref="/cms"
      />
    );
  }

  return (
    <div
      className="grid gap-4"
      style={{
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
      }}
      aria-label="Seções do Knowledge Hub"
    >
      {sections.map((section, index) => (
        <SectionCard key={section.id} section={section} index={index} />
      ))}
    </div>
  );
}
