import Link from 'next/link';
import { Settings } from 'lucide-react';
import { getActiveSections } from '@/lib/data';
import { SearchBar } from './SearchBar';
import { NavLink, NavCmsLink } from './NavLink';

export async function Sidebar() {
  let sections: Awaited<ReturnType<typeof getActiveSections>> = [];

  try {
    sections = await getActiveSections();
  } catch {
    // Sidebar nav degrades gracefully on fetch error
  }

  return (
    <aside
      className="sidebar-dark flex h-screen w-60 shrink-0 flex-col border-r"
      style={{
        backgroundColor: 'var(--color-sidebar-bg)',
        borderColor: 'var(--color-sidebar-border)',
        colorScheme: 'dark',
      }}
      aria-label="Navegação principal"
    >
      {/* Logo / Header */}
      <div
        className="flex h-14 items-center px-3"
        style={{ borderBottom: '1px solid var(--color-sidebar-border)' }}
      >
        <Link
          href="/"
          className="flex items-center gap-2 font-bold leading-none focus-visible:outline-none"
          style={{ color: 'var(--color-sidebar-text-primary)', fontSize: '16px' }}
          aria-label="Team Hub — ir para a página inicial"
        >
          <span
            className="flex size-6 items-center justify-center rounded"
            style={{ backgroundColor: 'var(--color-brand-500)' }}
            aria-hidden="true"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 7h10M7 2v10"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          Team Hub
        </Link>
      </div>

      {/* Search bar */}
      <div className="pt-3">
        <SearchBar />
      </div>

      {/* Nav sections — scrollable */}
      <nav
        className="flex-1 overflow-y-auto px-1.5 py-2"
        aria-label="Seções"
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--color-sidebar-bg-active) transparent',
        }}
      >
        {sections.length > 0 && (
          <div className="mb-1">
            <span
              className="mb-1 block px-3 text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--color-sidebar-text-muted)', letterSpacing: '0.06em' }}
            >
              Seções
            </span>
            <ul role="list" className="flex flex-col gap-0.5">
              {sections.map((section) => (
                <li key={section.id}>
                  <NavLink section={section} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>

      {/* Bottom nav — CMS link */}
      <div
        className="px-1.5 py-3"
        style={{ borderTop: '1px solid var(--color-sidebar-border)' }}
      >
        <span
          className="mb-1 block px-3 text-xs font-semibold uppercase tracking-wider"
          style={{ color: 'var(--color-sidebar-text-muted)', letterSpacing: '0.06em' }}
        >
          Administração
        </span>
        <NavCmsLink
          href="/cms"
          label="CMS"
          icon={<Settings size={14} />}
        />
      </div>
    </aside>
  );
}
