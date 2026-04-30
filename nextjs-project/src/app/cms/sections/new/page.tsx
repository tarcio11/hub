"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SectionForm } from "@/components/cms/SectionForm";

export default function NewSectionPage() {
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
              Nova Seção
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
        Nova Seção
      </h1>

      <SectionForm mode="create" />
    </div>
  );
}
