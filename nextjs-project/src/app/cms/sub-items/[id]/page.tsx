"use client";

import { use } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { SubItemForm } from "@/components/cms/SubItemForm";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import type { SubItem } from "@/lib/types";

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

/* ─── Form skeleton ──────────────────────────────────────── */

function EditSubItemSkeleton({ isDocument }: { isDocument: boolean }) {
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
      {/* Title field */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <Skeleton
          style={{
            height: "13px",
            width: "50px",
            borderRadius: "var(--radius-xs)",
          }}
        />
        <Skeleton
          style={{
            height: "36px",
            width: "100%",
            borderRadius: "var(--radius-sm)",
          }}
        />
      </div>
      {/* Type badge (read-only) */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <Skeleton
          style={{
            height: "13px",
            width: "35px",
            borderRadius: "var(--radius-xs)",
          }}
        />
        <Skeleton
          style={{
            height: "28px",
            width: "160px",
            borderRadius: "var(--radius-md)",
          }}
        />
      </div>
      {/* Conditional content */}
      {isDocument ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
          <Skeleton
            style={{
              height: "13px",
              width: "70px",
              borderRadius: "var(--radius-xs)",
              marginBottom: "6px",
            }}
          />
          <Skeleton
            style={{
              height: "40px",
              width: "100%",
              borderRadius: `var(--radius-md) var(--radius-md) 0 0`,
            }}
          />
          <Skeleton
            style={{
              height: "300px",
              width: "100%",
              borderRadius: `0 0 var(--radius-md) var(--radius-md)`,
            }}
          />
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <Skeleton
            style={{
              height: "13px",
              width: "25px",
              borderRadius: "var(--radius-xs)",
            }}
          />
          <Skeleton
            style={{
              height: "36px",
              width: "100%",
              borderRadius: "var(--radius-sm)",
            }}
          />
        </div>
      )}
      {/* Display order */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <Skeleton
          style={{
            height: "13px",
            width: "80px",
            borderRadius: "var(--radius-xs)",
          }}
        />
        <Skeleton
          style={{
            height: "36px",
            width: "100px",
            borderRadius: "var(--radius-sm)",
          }}
        />
      </div>
      {/* Section parent */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <Skeleton
          style={{
            height: "13px",
            width: "65px",
            borderRadius: "var(--radius-xs)",
          }}
        />
        <Skeleton
          style={{
            height: "36px",
            width: "100%",
            borderRadius: "var(--radius-sm)",
          }}
        />
      </div>
    </div>
  );
}

/* ─── Page ────────────────────────────────────────────────── */

interface EditSubItemPageProps {
  params: Promise<{ id: string }>;
}

export default function EditSubItemPage({ params }: EditSubItemPageProps) {
  const { id } = use(params);

  const {
    data: subItem,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<SubItem>({
    queryKey: ["sub-item", id],
    queryFn: () => apiFetch(`/sub-items/${id}`),
    retry: 1,
  });

  const isDocument = subItem?.type === "document";

  return (
    <div
      style={{
        maxWidth: "720px",
        margin: "0 auto",
        padding: "32px 24px 64px",
      }}
    >
      {/* Skip link */}
      <a
        href="#subitem-form"
        style={{
          position: "absolute",
          left: "-9999px",
          top: "auto",
          width: "1px",
          height: "1px",
          overflow: "hidden",
        }}
        onFocus={(e) => {
          const el = e.currentTarget as HTMLElement;
          el.style.left = "12px";
          el.style.top = "12px";
          el.style.width = "auto";
          el.style.height = "auto";
        }}
        onBlur={(e) => {
          const el = e.currentTarget as HTMLElement;
          el.style.left = "-9999px";
          el.style.width = "1px";
          el.style.height = "1px";
        }}
      >
        Pular para o formulário
      </a>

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
            {isLoading ? (
              <Skeleton
                style={{
                  height: "13px",
                  width: "100px",
                  borderRadius: "var(--radius-xs)",
                }}
              />
            ) : (
              <span
                aria-current="page"
                style={{
                  fontSize: "0.8125rem",
                  fontWeight: 500,
                  color: "var(--color-text-primary)",
                }}
              >
                {subItem?.title ?? "Editar Sub-item"}
              </span>
            )}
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
        {isLoading ? (
          <Skeleton
            style={{
              height: "30px",
              width: "240px",
              borderRadius: "var(--radius-sm)",
            }}
          />
        ) : (
          (subItem?.title ?? "Editar Sub-item")
        )}
      </h1>

      {/* Loading state */}
      {isLoading && <EditSubItemSkeleton isDocument={true} />}

      {/* Error state */}
      {isError && !isLoading && (
        <ErrorState
          message={
            (error as { message?: string })?.message ===
            "API_URL_NOT_CONFIGURED"
              ? "URL da API não configurada."
              : "Não foi possível carregar o sub-item. Verifique sua conexão e tente novamente."
          }
          onRetry={() => refetch()}
        />
      )}

      {/* Form — populated state */}
      {!isLoading && !isError && subItem && (
        <main id="subitem-form">
          <SubItemForm mode="edit" subItem={subItem} />
        </main>
      )}
    </div>
  );
}
