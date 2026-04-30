"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { SubItemForm } from "@/components/cms/SubItemForm";

/* ─── Breadcrumb link helper ─────────────────────────────── */

function BreadcrumbLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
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
      {children}
    </Link>
  );
}

/* ─── Inner content — needs useSearchParams (wrapped in Suspense) ── */

function NewSubItemContent() {
  const searchParams = useSearchParams();
  const sectionId = searchParams.get("sectionId") ?? undefined;

  return (
    <div
      style={{
        maxWidth: "720px",
        margin: "0 auto",
        padding: "32px 24px 64px",
      }}
    >
      {/* Breadcrumb */}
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
            <BreadcrumbLink href="/cms">CMS</BreadcrumbLink>
          </li>
          <li aria-hidden="true">
            <ChevronRight
              size={13}
              style={{ color: "var(--color-text-tertiary)" }}
            />
          </li>
          <li>
            <BreadcrumbLink href="/cms">Sub-itens</BreadcrumbLink>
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
              Novo Sub-item
            </span>
          </li>
        </ol>
      </nav>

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
        Novo Sub-item
      </h1>

      <SubItemForm mode="create" defaultSectionId={sectionId} />
    </div>
  );
}

/* ─── Page ────────────────────────────────────────────────── */

export default function NewSubItemPage() {
  return (
    // useSearchParams() must be inside a Suspense boundary (Next.js requirement)
    <Suspense fallback={null}>
      <NewSubItemContent />
    </Suspense>
  );
}
