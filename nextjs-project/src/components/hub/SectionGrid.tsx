import { Layers } from "lucide-react";
import { SectionCard } from "./SectionCard";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Section } from "@/lib/types";

interface SectionGridProps {
  sections: Section[];
}

export function SectionGrid({ sections }: SectionGridProps) {
  if (sections.length === 0) {
    return (
      <EmptyState
        icon={Layers}
        title="Nenhuma seção disponível"
        description="Comece criando sua primeira seção no CMS."
        ctaLabel="Ir para o CMS"
        ctaHref="/cms"
      />
    );
  }

  return (
    <div
      className="grid gap-4"
      style={{
        gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
      }}
      aria-label="Seções do Knowledge Hub"
    >
      {sections.map((section, index) => (
        <SectionCard key={section.id} section={section} index={index} />
      ))}
    </div>
  );
}
