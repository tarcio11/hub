import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText } from "lucide-react";
import type { Metadata } from "next";
import { getSectionBySlug, getSubItemsBySectionId } from "@/lib/data";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { ContentGroup } from "@/components/sections/ContentGroup";
import { SectionGroupsProvider } from "@/components/sections/SectionGroupsProvider";
import { groupNameToSlug } from "@/lib/utils";
import type { SubItem } from "@/lib/types";

interface SectionPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: SectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const section = await getSectionBySlug(slug);

  if (!section) {
    return { title: "Seção não encontrada — Team Hub" };
  }

  return {
    title: `${section.name} — Team Hub`,
    description: section.description,
  };
}

/** Group items by their .group field; items without a group go to "Geral" (always last). */
function groupSubItems(
  items: SubItem[],
): Array<{ name: string; items: SubItem[] }> {
  const map = new Map<string, SubItem[]>();

  for (const item of items) {
    const key = item.group?.trim() || "Geral";
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(item);
  }

  // Sort groups by the displayOrder of their first item; "Geral" always last
  const entries = [...map.entries()];
  const geral = entries.find(([name]) => name === "Geral");
  const rest = entries
    .filter(([name]) => name !== "Geral")
    .sort(
      ([, a], [, b]) => (a[0]?.displayOrder ?? 0) - (b[0]?.displayOrder ?? 0),
    );

  const sorted = geral ? [...rest, geral] : rest;
  return sorted.map(([name, groupItems]) => ({ name, items: groupItems }));
}

export default async function SectionPage({ params }: SectionPageProps) {
  const { slug } = await params;

  const section = await getSectionBySlug(slug);

  if (!section) {
    notFound();
  }

  const subItems = await getSubItemsBySectionId(section.id);
  const groups = groupSubItems(subItems);

  const docCount = subItems.filter((i) => i.type === "document").length;
  const linkCount = subItems.filter((i) => i.type === "external_link").length;

  // Build nav items for sidebar contextual links
  const navGroups = groups.map((g) => ({
    name: g.name,
    anchor: groupNameToSlug(g.name),
    count: g.items.length,
  }));

  return (
    <div
      className="mx-auto max-w-[800px] px-6 py-8"
      style={{
        animation: "page-enter var(--duration-normal) var(--ease-out) both",
      }}
    >
      {/* Populate sidebar contextual groups (client-side via Zustand) */}
      <SectionGroupsProvider slug={slug} groups={navGroups} />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-1.5 text-sm"
      >
        <Link
          href="/"
          className="text-[var(--color-text-secondary)] transition-colors duration-[var(--duration-fast)] hover:text-[var(--color-text-brand)]"
        >
          Hub
        </Link>
        <span
          className="select-none"
          style={{ color: "var(--color-text-tertiary)" }}
          aria-hidden="true"
        >
          ›
        </span>
        <span
          className="font-medium"
          style={{ color: "var(--color-text-primary)" }}
          aria-current="page"
        >
          {section.name}
        </span>
      </nav>

      {/* Section header card */}
      <SectionHeader
        section={section}
        docCount={docCount}
        linkCount={linkCount}
        className="mb-8"
      />

      {/* Content groups or empty state */}
      {subItems.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Nenhum conteúdo ainda"
          description="Esta seção não possui sub-itens publicados."
        />
      ) : (
        <div className="space-y-10">
          {groups.map((group, index) => (
            <ContentGroup
              key={group.name}
              name={group.name}
              items={group.items}
              animationDelay={index * 60}
            />
          ))}
        </div>
      )}
    </div>
  );
}
