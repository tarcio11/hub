"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Layers, Plus } from "lucide-react";
import { MOCK_SECTIONS } from "@/lib/data";
import { apiFetch } from "@/lib/api";
import { useToastStore } from "@/stores/toast";
import { SectionListItem } from "@/components/cms/SectionListItem";
import { ConfirmDialog } from "@/components/cms/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import type { Section, SectionStatus } from "@/lib/types";

/* ─── Skeleton rows while loading ──────────────────────────── */

function SectionListSkeleton() {
  return (
    <div
      style={{
        border: "1px solid var(--color-border-default)",
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
      }}
    >
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            height: "56px",
            display: "flex",
            alignItems: "center",
            padding: "0 16px",
            gap: "12px",
            borderBottom:
              i < 2 ? "1px solid var(--color-border-muted)" : "none",
            backgroundColor: "var(--color-bg-default)",
          }}
        >
          {/* dot */}
          <Skeleton className="size-2 rounded-full shrink-0" />
          {/* name + slug */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <Skeleton className="h-3.5 w-32 rounded-sm" />
            <Skeleton className="h-3 w-24 rounded-sm" />
          </div>
          {/* badge */}
          <Skeleton className="h-5 w-14 rounded-full" />
        </div>
      ))}
    </div>
  );
}

/* ─── Primary button helper ─────────────────────────────────── */

function PrimaryLink({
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
        height: "32px",
        padding: "0 12px",
        borderRadius: "var(--radius-md)",
        backgroundColor: "var(--color-brand-500)",
        color: "var(--color-text-inverse)",
        fontSize: "0.8125rem",
        fontWeight: 500,
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        textDecoration: "none",
        boxShadow: "var(--shadow-sm)",
        transition: `background-color var(--duration-fast) var(--ease-in-out), box-shadow var(--duration-fast) var(--ease-in-out), transform var(--duration-instant) var(--ease-in)`,
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.backgroundColor = "var(--color-brand-600)";
        el.style.boxShadow = "var(--shadow-md)";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.backgroundColor = "var(--color-brand-500)";
        el.style.boxShadow = "var(--shadow-sm)";
      }}
      onMouseDown={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.backgroundColor = "var(--color-brand-700)";
        el.style.transform = "scale(0.98)";
        el.style.boxShadow = "none";
      }}
      onMouseUp={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.backgroundColor = "var(--color-brand-600)";
        el.style.transform = "scale(1)";
      }}
    >
      {children}
    </Link>
  );
}

/* ─── CMS Dashboard Page ────────────────────────────────────── */

export default function CMSDashboardPage() {
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);

  /* ── Data ── */
  const {
    data: fetchedSections,
    isLoading,
    isError,
    refetch,
  } = useQuery<Section[]>({
    queryKey: ["sections", "all"],
    queryFn: async () => {
      const apiBase = process.env.NEXT_PUBLIC_API_URL;
      if (!apiBase) {
        // Dev fallback — return all mock sections (active + inactive)
        return MOCK_SECTIONS;
      }
      return apiFetch<Section[]>("/sections?status=all");
    },
  });

  /* ── Local ordered state (for optimistic reorder) ── */
  const [localSections, setLocalSections] = useState<Section[]>([]);

  useEffect(() => {
    if (fetchedSections) {
      setLocalSections(
        [...fetchedSections].sort((a, b) => a.displayOrder - b.displayOrder),
      );
    }
  }, [fetchedSections]);

  /* ── Delete state ── */
  const [deleteTarget, setDeleteTarget] = useState<Section | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  /* ── Toggle status mutation ── */
  const toggleStatusMutation = useMutation({
    mutationFn: async ({
      id,
      currentStatus,
    }: {
      id: string;
      currentStatus: SectionStatus;
    }) => {
      const newStatus: SectionStatus =
        currentStatus === "active" ? "inactive" : "active";
      const apiBase = process.env.NEXT_PUBLIC_API_URL;
      if (apiBase) {
        await apiFetch(`/sections/${id}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: newStatus }),
        });
      }
      return newStatus;
    },
    onMutate: ({ id, currentStatus }) => {
      // Optimistic update
      const newStatus: SectionStatus =
        currentStatus === "active" ? "inactive" : "active";
      setLocalSections((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s)),
      );
      return { id, previousStatus: currentStatus };
    },
    onSuccess: (newStatus) => {
      addToast({
        variant: "success",
        message:
          newStatus === "active"
            ? "Seção reativada com sucesso"
            : "Seção inativada com sucesso",
      });
      queryClient.invalidateQueries({ queryKey: ["sections", "all"] });
      queryClient.invalidateQueries({ queryKey: ["sections"] });
    },
    onError: (_, __, context) => {
      // Revert optimistic update
      if (context) {
        setLocalSections((prev) =>
          prev.map((s) =>
            s.id === context.id ? { ...s, status: context.previousStatus } : s,
          ),
        );
      }
      addToast({
        variant: "error",
        message: "Erro ao alterar status da seção",
      });
    },
  });

  /* ── Reorder mutation ── */
  const reorderMutation = useMutation({
    mutationFn: async (items: { id: string; displayOrder: number }[]) => {
      const apiBase = process.env.NEXT_PUBLIC_API_URL;
      if (apiBase) {
        await apiFetch("/sections/reorder", {
          method: "PUT",
          body: JSON.stringify({ items }),
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sections", "all"] });
      queryClient.invalidateQueries({ queryKey: ["sections"] });
    },
    onError: (_, __, context: { previous: Section[] } | undefined) => {
      // Restore previous order
      if (context?.previous) setLocalSections(context.previous);
      addToast({
        variant: "error",
        message: "Erro ao reordenar seções. Ordem restaurada.",
      });
    },
  });

  /* ── Delete mutation ── */
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const apiBase = process.env.NEXT_PUBLIC_API_URL;
      if (apiBase) {
        await apiFetch(`/sections/${id}`, { method: "DELETE" });
      }
    },
  });

  /* ── Handlers ── */

  const handleToggleStatus = useCallback(
    (section: Section) => {
      toggleStatusMutation.mutate({
        id: section.id,
        currentStatus: section.status,
      });
    },
    [toggleStatusMutation],
  );

  const handleMoveUp = useCallback(
    (id: string) => {
      setLocalSections((prev) => {
        const idx = prev.findIndex((s) => s.id === id);
        if (idx <= 0) return prev;
        const next = [...prev];
        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
        const reorderPayload = next.map((s, i) => ({
          id: s.id,
          displayOrder: i + 1,
        }));
        reorderMutation.mutate(reorderPayload, {
          onError: () => {
            // Revert happens in onError via context
          },
        });
        return next;
      });
    },
    [reorderMutation],
  );

  const handleMoveDown = useCallback(
    (id: string) => {
      setLocalSections((prev) => {
        const idx = prev.findIndex((s) => s.id === id);
        if (idx < 0 || idx >= prev.length - 1) return prev;
        const next = [...prev];
        [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
        const reorderPayload = next.map((s, i) => ({
          id: s.id,
          displayOrder: i + 1,
        }));
        reorderMutation.mutate(reorderPayload);
        return next;
      });
    },
    [reorderMutation],
  );

  const handleDeleteRequest = useCallback((section: Section) => {
    setDeleteTarget(section);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    const targetName = deleteTarget.name;

    setDeletingId(targetId);
    setDeleteTarget(null);

    try {
      await deleteMutation.mutateAsync(targetId);
      addToast({
        variant: "success",
        message: `Seção "${targetName}" removida com sucesso`,
      });
      // Wait for exit animation before updating local list
      setTimeout(() => {
        setLocalSections((prev) => prev.filter((s) => s.id !== targetId));
        setDeletingId(null);
        queryClient.invalidateQueries({ queryKey: ["sections", "all"] });
        queryClient.invalidateQueries({ queryKey: ["sections"] });
      }, 300);
    } catch {
      setDeletingId(null);
      addToast({ variant: "error", message: "Erro ao remover seção" });
    }
  }, [deleteTarget, deleteMutation, addToast, queryClient]);

  /* ── Render ── */

  const isEmpty = !isLoading && !isError && localSections.length === 0;
  const hasData = !isLoading && !isError && localSections.length > 0;

  return (
    <div className="p-8">
      {/* CMS Header */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "24px",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: "1.5rem",
              fontWeight: 700,
              letterSpacing: "-0.025em",
              color: "var(--color-text-primary)",
              marginBottom: "4px",
            }}
          >
            Seções
          </h1>
          <p
            style={{
              fontSize: "0.875rem",
              color: "var(--color-text-secondary)",
            }}
          >
            Gerencie as seções do Knowledge Hub
          </p>
        </div>

        <PrimaryLink href="/cms/sections/new">
          <Plus size={16} aria-hidden />
          Nova Seção
        </PrimaryLink>
      </header>

      {/* Loading state */}
      {isLoading && <SectionListSkeleton />}

      {/* Error state */}
      {isError && (
        <ErrorState
          message="Não foi possível carregar as seções"
          onRetry={() => refetch()}
        />
      )}

      {/* Empty state */}
      {isEmpty && (
        <EmptyState
          icon={Layers}
          title="Nenhuma seção criada"
          description="Crie a primeira seção para começar a organizar o conhecimento da equipe."
          ctaLabel="Criar primeira seção"
          ctaHref="/cms/sections/new"
        />
      )}

      {/* Populated state */}
      {hasData && (
        <div
          role="region"
          aria-label="Lista de seções"
          style={{
            border: "1px solid var(--color-border-default)",
            borderRadius: "var(--radius-lg)",
            overflow: "hidden",
          }}
        >
          <ul role="list" aria-label="Seções">
            {localSections.map((section, index) => (
              <SectionListItem
                key={section.id}
                section={section}
                isFirst={index === 0}
                isLast={index === localSections.length - 1}
                isDeleting={deletingId === section.id}
                onToggleStatus={handleToggleStatus}
                onDeleteRequest={handleDeleteRequest}
                onMoveUp={handleMoveUp}
                onMoveDown={handleMoveDown}
              />
            ))}
          </ul>
        </div>
      )}

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Remover seção?"
        description={
          deleteTarget
            ? `Tem certeza que deseja remover "${deleteTarget.name}"? Esta ação é permanente.`
            : ""
        }
        confirmLabel="Remover"
        cancelLabel="Cancelar"
        onConfirm={handleDeleteConfirm}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
