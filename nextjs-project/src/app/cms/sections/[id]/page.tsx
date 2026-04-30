"use client";

import { use } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { SectionForm } from "@/components/cms/SectionForm";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import type { Section, SubItem } from "@/lib/types";

/* ─── Skeleton while loading section data ─────────────────── */

function SectionFormSkeleton() {
  return (
    <div
      style={{
        backgroundColor: "var(--color-bg-default)",
        border: "1px solid var(--color-border-default)",
        borderRadius: "var(--radius-lg)",
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        gap: "20px",
      }}
      aria-label="Carregando formulário…"
    >
      {/* 5 field skeletons */}
      {[
        { w: "100%", lw: 60 },
        { w: "100%", lw: 40 },
        { w: 184, lw: 80 },
        { w: "100%", lw: 100, h: 96 },
        { w: 200, lw: 45 },
      ].map((f, i) => (
        <div
          key={i}
          style={{ display: "flex", flexDirection: "column", gap: "6px" }}
        >
          {/* Label skeleton */}
          <Skeleton
            style={{
              height: "13px",
              width: `${f.lw}px`,
              borderRadius: "var(--radius-xs)",
            }}
          />
          {/* Input skeleton */}
          <Skeleton
            style={{
              height: `${f.h ?? 36}px`,
              width: f.w,
              borderRadius: "var(--radius-sm)",
            }}
          />
        </div>
      ))}
    </div>
  );
}

/* ─── Breadcrumb ─────────────────────────────────────────── */

interface BreadcrumbProps {
  sectionName?: string;
}

function Breadcrumb({ sectionName }: BreadcrumbProps) {
  return (
    <nav aria-label="Caminho de navegação" style={{ marginBottom: "24px" }}>
      <ol
        style={{
          listStyle: "none",
          margin: 0,
          padding: 0,
          display: "flex",
          alignItems: "center",
          gap: "4px",
          flexWrap: "wrap",
        }}
      >
        <li>
          <Link
            href="/cms"
            style={{
              fontSize: "0.8125rem",
              color: "var(--color-text-secondary)",
              textDecoration: "none",
              transition: `color var(--duration-fast) var(--ease-in-out)`,
            }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLElement).style.color =
                "var(--color-text-brand)")
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLElement).style.color =
                "var(--color-text-secondary)")
            }
          >
            CMS
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight
            size={13}
            style={{ color: "var(--color-text-tertiary)" }}
          />
        </li>
        <li>
          <Link
            href="/cms"
            style={{
              fontSize: "0.8125rem",
              color: "var(--color-text-secondary)",
              textDecoration: "none",
              transition: `color var(--duration-fast) var(--ease-in-out)`,
            }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLElement).style.color =
                "var(--color-text-brand)")
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLElement).style.color =
                "var(--color-text-secondary)")
            }
          >
            Seções
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight
            size={13}
            style={{ color: "var(--color-text-tertiary)" }}
          />
        </li>
        <li>
          <span
            aria-current="page"
            style={{
              fontSize: "0.8125rem",
              fontWeight: 500,
              color: "var(--color-text-primary)",
            }}
          >
            {sectionName ?? (
              <Skeleton
                style={{
                  display: "inline-block",
                  width: "80px",
                  height: "13px",
                  borderRadius: "var(--radius-xs)",
                }}
              />
            )}
          </span>
        </li>
      </ol>
    </nav>
  );
}

/* ─── Edit page ─────────────────────────────────────────── */

interface SectionWithSubItems extends Section {
  subItems: SubItem[];
}

interface EditSectionPageProps {
  params: Promise<{ id: string }>;
}

export default function EditSectionPage({ params }: EditSectionPageProps) {
  const { id } = use(params);

  const {
    data: section,
    isLoading,
    isError,
    refetch,
  } = useQuery<SectionWithSubItems>({
    queryKey: ["section", id],
    queryFn: () => apiFetch<SectionWithSubItems>(`/sections/${id}`),
    retry: 1,
  });

  return (
    <div
      style={{
        maxWidth: "720px",
        margin: "0 auto",
        padding: "32px 24px 64px",
      }}
    >
      <Breadcrumb sectionName={section?.name} />

      {/* Page heading */}
      <h1
        style={{
          fontSize: "1.5rem",
          fontWeight: 700,
          letterSpacing: "-0.025em",
          color: "var(--color-text-primary)",
          margin: "0 0 24px",
        }}
      >
        {isLoading ? (
          <Skeleton
            style={{
              display: "inline-block",
              width: "200px",
              height: "30px",
              borderRadius: "var(--radius-sm)",
            }}
          />
        ) : (
          (section?.name ?? "Editar Seção")
        )}
      </h1>

      {/* Loading state */}
      {isLoading && <SectionFormSkeleton />}

      {/* Error state */}
      {isError && !isLoading && (
        <ErrorState
          message="Não foi possível carregar a seção. Verifique sua conexão e tente novamente."
          onRetry={() => refetch()}
        />
      )}

      {/* Populated state */}
      {!isLoading && !isError && section && (
        <SectionForm mode="edit" section={section} />
      )}
    </div>
  );
}
