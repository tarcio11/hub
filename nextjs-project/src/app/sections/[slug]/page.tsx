import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FileText } from 'lucide-react';
import type { Metadata } from 'next';
import { getSectionBySlug, getSubItemsBySectionId } from '@/lib/data';
import { StatusBadge } from '@/components/cms/StatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { SubItemAccordion } from '@/components/sections/SubItemAccordion';

interface SectionPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: SectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const section = await getSectionBySlug(slug);

  if (!section) {
    return { title: 'Seção não encontrada — Team Hub' };
  }

  return {
    title: `${section.name} — Team Hub`,
    description: section.description,
  };
}

export default async function SectionPage({ params }: SectionPageProps) {
  const { slug } = await params;

  const section = await getSectionBySlug(slug);

  if (!section) {
    notFound();
  }

  const subItems = await getSubItemsBySectionId(section.id);

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-sm">
        <Link
          href="/"
          className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-brand)] transition-colors duration-[var(--duration-fast)]"
        >
          Hub
        </Link>
        <span
          className="select-none"
          style={{ color: 'var(--color-text-tertiary)' }}
          aria-hidden="true"
        >
          /
        </span>
        <span
          className="font-medium"
          style={{ color: 'var(--color-text-primary)' }}
          aria-current="page"
        >
          {section.name}
        </span>
      </nav>

      {/* Section header */}
      <header className="mb-8">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          {/* Color dot */}
          <span
            className="inline-block size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: section.color }}
            aria-hidden="true"
          />
          {/* Section title */}
          <h1
            className="text-2xl font-bold leading-tight"
            style={{ color: 'var(--color-text-primary)' }}
          >
            {section.name}
          </h1>
          {/* Status badge */}
          <StatusBadge status={section.status} />
        </div>

        {/* Description */}
        {section.description && (
          <p
            className="text-sm leading-relaxed"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {section.description}
          </p>
        )}
      </header>

      {/* Sub-items */}
      {subItems.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Nenhum conteúdo ainda"
          description="Esta seção não possui sub-itens publicados."
        />
      ) : (
        <ul role="list" className="flex flex-col gap-2">
          {subItems.map((subItem) => (
            <li key={subItem.id}>
              <SubItemAccordion subItem={subItem} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
