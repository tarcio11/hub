"use client";

/**
 * SubItemForm — Unified create/edit form for sub-items.
 *
 * Spec: cms-subitem-editor.md → Componente: SubItemForm
 *
 * Key behaviours:
 * - In edit mode, "Tipo" is read-only (imutável — spec rule)
 * - Conditional field: Markdown editor (document) | URL input (external_link)
 * - Conditional field transitions with opacity 0→1 crossfade (duration-normal, ease-out)
 * - POST /api/sub-items (create) | PATCH /api/sub-items/:id (edit)
 * - On success: invalidate ['section', sectionId] + toast + redirect to /cms/sections/:sectionId
 */

import React, { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { z } from "zod";
import { apiFetch } from "@/lib/api";
import { useToastStore } from "@/stores/toast";
import { MarkdownEditor } from "@/components/cms/MarkdownEditor";
import type { Section, SubItem, SubItemType } from "@/lib/types";

/* ─── Zod schema ──────────────────────────────────────────── */

const subItemCreateSchema = z
  .object({
    title: z
      .string()
      .min(2, "Título deve ter pelo menos 2 caracteres.")
      .max(120, "Título deve ter no máximo 120 caracteres.")
      .refine((v) => v.trim().length > 0, "Título não pode ser vazio."),
    type: z.enum(["document", "external_link"]),
    content: z.string().optional(),
    url: z.string().optional(),
    displayOrder: z
      .number()
      .int("Ordem deve ser um número inteiro.")
      .min(0, "Ordem deve ser 0 ou maior."),
    sectionId: z.string().min(1, "Selecione uma seção pai."),
  })
  .superRefine((data, ctx) => {
    if (data.type === "external_link") {
      if (!data.url || data.url.trim() === "") {
        ctx.addIssue({
          path: ["url"],
          code: z.ZodIssueCode.custom,
          message: "URL é obrigatória para sub-itens do tipo link externo.",
        });
      } else if (!/^https?:\/\//.test(data.url)) {
        ctx.addIssue({
          path: ["url"],
          code: z.ZodIssueCode.custom,
          message: "Informe uma URL válida, incluindo http:// ou https://",
        });
      }
    }
  });

// Edit schema — title, content/url only (type is immutable)
const subItemEditSchema = z
  .object({
    title: z
      .string()
      .min(2, "Título deve ter pelo menos 2 caracteres.")
      .max(120, "Título deve ter no máximo 120 caracteres.")
      .refine((v) => v.trim().length > 0, "Título não pode ser vazio."),
    content: z.string().optional(),
    url: z.string().optional(),
    displayOrder: z
      .number()
      .int("Ordem deve ser um número inteiro.")
      .min(0, "Ordem deve ser 0 ou maior."),
    sectionId: z.string().min(1, "Selecione uma seção pai."),
  })
  .superRefine((data, ctx) => {
    // url validation is only done when we know the type — handled externally via currentType
    void data;
    void ctx;
  });

type FieldErrors = Partial<
  Record<
    "title" | "type" | "content" | "url" | "displayOrder" | "sectionId",
    string
  >
>;

/* ─── Field wrapper ───────────────────────────────────────── */

interface FieldProps {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string;
  helper?: string;
  children: React.ReactNode;
}

function Field({
  label,
  htmlFor,
  required,
  error,
  helper,
  children,
}: FieldProps) {
  const errorId = `${htmlFor}-error`;
  const helperId = `${htmlFor}-helper`;
  return (
    <div>
      <label
        htmlFor={htmlFor}
        style={{
          display: "block",
          fontSize: "0.8125rem",
          fontWeight: 500,
          color: error
            ? "var(--color-error-text)"
            : "var(--color-text-primary)",
          marginBottom: "4px",
        }}
      >
        {label}
        {required && (
          <span
            aria-hidden="true"
            style={{ color: "var(--color-error-text)", marginLeft: "2px" }}
          >
            *
          </span>
        )}
      </label>
      <div aria-describedby={error ? errorId : helper ? helperId : undefined}>
        {children}
      </div>
      {error && (
        <p
          id={errorId}
          role="alert"
          style={{
            marginTop: "4px",
            fontSize: "0.75rem",
            color: "var(--color-error-text)",
          }}
        >
          {error}
        </p>
      )}
      {helper && !error && (
        <p
          id={helperId}
          style={{
            marginTop: "4px",
            fontSize: "0.75rem",
            color: "var(--color-text-secondary)",
          }}
        >
          {helper}
        </p>
      )}
    </div>
  );
}

/* ─── Input ───────────────────────────────────────────────── */

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  hasError?: boolean;
}

const InputField = React.forwardRef<HTMLInputElement, InputFieldProps>(
  function InputField({ id, hasError, style, onFocus, onBlur, ...props }, ref) {
    const [focused, setFocused] = useState(false);
    return (
      <input
        ref={ref}
        id={id}
        aria-invalid={hasError ? "true" : undefined}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={{
          width: "100%",
          height: "36px",
          padding: "0 12px",
          fontSize: "0.875rem",
          fontWeight: 400,
          fontFamily: "var(--font-sans)",
          color: "var(--color-text-primary)",
          backgroundColor: hasError
            ? "var(--color-error-bg)"
            : "var(--color-bg-default)",
          border: `1px solid ${
            hasError
              ? "var(--color-error-border)"
              : focused
                ? "var(--color-border-focus)"
                : "var(--color-border-default)"
          }`,
          borderRadius: "var(--radius-sm)",
          boxShadow: focused && !hasError ? "var(--shadow-inner)" : "none",
          outline: "none",
          boxSizing: "border-box",
          transition: `border-color var(--duration-fast) var(--ease-in-out), box-shadow var(--duration-fast) var(--ease-in-out)`,
          ...style,
        }}
        {...props}
      />
    );
  },
);
InputField.displayName = "InputField";

/* ─── Select ──────────────────────────────────────────────── */

interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  hasError?: boolean;
  options: { value: string; label: string }[];
}

const SelectField = React.forwardRef<HTMLSelectElement, SelectFieldProps>(
  function SelectField(
    { id, hasError, options, style, onFocus, onBlur, ...props },
    ref,
  ) {
    const [focused, setFocused] = useState(false);
    return (
      <select
        ref={ref}
        id={id}
        aria-invalid={hasError ? "true" : undefined}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={{
          width: "100%",
          height: "36px",
          padding: "0 12px",
          fontSize: "0.875rem",
          fontWeight: 400,
          fontFamily: "var(--font-sans)",
          color: "var(--color-text-primary)",
          backgroundColor: "var(--color-bg-default)",
          border: `1px solid ${
            hasError
              ? "var(--color-error-border)"
              : focused
                ? "var(--color-border-focus)"
                : "var(--color-border-default)"
          }`,
          borderRadius: "var(--radius-sm)",
          boxShadow: focused && !hasError ? "var(--shadow-inner)" : "none",
          outline: "none",
          cursor: "pointer",
          appearance: "auto",
          boxSizing: "border-box",
          transition: `border-color var(--duration-fast) var(--ease-in-out), box-shadow var(--duration-fast) var(--ease-in-out)`,
          ...style,
        }}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    );
  },
);
SelectField.displayName = "SelectField";

/* ─── Form skeleton (loading state) ──────────────────────── */

import { Skeleton } from "@/components/ui/Skeleton";

function SubItemFormSkeleton({ hasDocument }: { hasDocument: boolean }) {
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
      {/* Title */}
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
      {/* Type (read-only badge-like) */}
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
            height: "36px",
            width: "160px",
            borderRadius: "var(--radius-sm)",
          }}
        />
      </div>
      {/* Conditional content — if document type */}
      {hasDocument ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <Skeleton
            style={{
              height: "13px",
              width: "70px",
              borderRadius: "var(--radius-xs)",
            }}
          />
          {/* Toolbar */}
          <Skeleton
            style={{
              height: "40px",
              width: "100%",
              borderRadius: `var(--radius-md) var(--radius-md) 0 0`,
            }}
          />
          {/* Editor area */}
          <Skeleton
            style={{
              height: "300px",
              width: "100%",
              borderRadius: `0 0 var(--radius-md) var(--radius-md)`,
              marginTop: 0,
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

/* ─── Props ───────────────────────────────────────────────── */

interface SubItemFormProps {
  mode: "create" | "edit";
  /** Edit mode: pre-loaded sub-item data */
  subItem?: SubItem;
  /** Create mode: pre-selected section from query param */
  defaultSectionId?: string;
}

/* ─── Component ────────────────────────────────────────────── */

export function SubItemForm({
  mode,
  subItem,
  defaultSectionId,
}: SubItemFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  /* ─── Field state ──────────────────────────────────────── */

  const [title, setTitle] = useState(subItem?.title ?? "");
  const [type, setType] = useState<SubItemType>(subItem?.type ?? "document");
  const [content, setContent] = useState(subItem?.content ?? "");
  const [url, setUrl] = useState(subItem?.url ?? "");
  const [displayOrder, setDisplayOrder] = useState<string>(
    subItem?.displayOrder != null ? String(subItem.displayOrder) : "0",
  );
  const [sectionId, setSectionId] = useState(
    subItem?.sectionId ?? defaultSectionId ?? "",
  );
  const [errors, setErrors] = useState<FieldErrors>({});

  // Track previous type to animate conditional field crossfade
  const [conditionalVisible, setConditionalVisible] = useState(true);

  // IDs for aria
  const titleId = useId();
  const typeId = useId();
  const contentId = useId();
  const urlId = useId();
  const displayOrderId = useId();
  const sectionSelectId = useId();
  const conditionalRegionId = useId();

  // Refs for first-error focus
  const titleRef = useRef<HTMLInputElement>(null);
  const urlRef = useRef<HTMLInputElement>(null);
  const displayOrderRef = useRef<HTMLInputElement>(null);
  const sectionRef = useRef<HTMLSelectElement>(null);

  /* ─── Sections query (for "Seção pai" select) ─────────── */

  const { data: sectionsData, isLoading: sectionsLoading } = useQuery<
    Section[]
  >({
    queryKey: ["sections", "all"],
    queryFn: () => apiFetch("/sections?status=all"),
  });

  /* ─── Type change with crossfade ───────────────────────── */

  function handleTypeChange(newType: SubItemType) {
    setConditionalVisible(false);
    setTimeout(() => {
      setType(newType);
      setErrors((prev) => ({ ...prev, url: undefined, content: undefined }));
      setConditionalVisible(true);
    }, 50); // brief flicker out, then update, then fade in
  }

  /* ─── Save mutation ────────────────────────────────────── */

  const saveMutation = useMutation({
    mutationFn: async () => {
      const trimmedTitle = title.trim();
      const resolvedDisplayOrder = Number(displayOrder);

      if (mode === "create") {
        const payload: Record<string, unknown> = {
          sectionId,
          title: trimmedTitle,
          type,
          displayOrder: resolvedDisplayOrder,
        };
        if (type === "document" && content) payload.content = content;
        if (type === "external_link") payload.url = url.trim();
        return apiFetch("/sub-items", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      } else {
        // PATCH — type is NOT sent (immutable)
        const payload: Record<string, unknown> = {
          title: trimmedTitle,
          displayOrder: resolvedDisplayOrder,
          sectionId,
        };
        if (subItem?.type === "document") payload.content = content;
        if (subItem?.type === "external_link") payload.url = url.trim();
        return apiFetch(`/sub-items/${subItem!.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      }
    },
    onSuccess: () => {
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ["section", sectionId] });
      if (subItem?.id) {
        queryClient.invalidateQueries({ queryKey: ["sub-item", subItem.id] });
      }
      queryClient.invalidateQueries({ queryKey: ["sections", "all"] });

      addToast({ variant: "success", message: "Sub-item salvo com sucesso." });
      setTimeout(() => router.push(`/cms/sections/${sectionId}`), 500);
    },
    onError: (err: unknown) => {
      const apiErr = err as {
        statusCode?: number;
        message?: string;
        field?: string;
      };
      if (apiErr?.statusCode === 409) {
        setErrors({
          title: "Já existe um sub-item com esse título nesta seção.",
        });
        titleRef.current?.focus();
      } else {
        addToast({
          variant: "error",
          message:
            "Erro ao salvar sub-item. O conteúdo não foi perdido — tente novamente.",
        });
      }
    },
  });

  /* ─── Form submit ──────────────────────────────────────── */

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const newErrors: FieldErrors = {};

    // Validate title
    const titleResult = z
      .string()
      .min(2, "Título deve ter pelo menos 2 caracteres.")
      .max(120, "Título deve ter no máximo 120 caracteres.")
      .safeParse(title.trim());
    if (!titleResult.success) {
      newErrors.title = titleResult.error.issues[0].message;
    }

    // Validate type (create mode only)
    if (mode === "create" && !type) {
      newErrors.type = "Selecione um tipo.";
    }

    // Validate URL if external_link
    const activeType = mode === "edit" ? (subItem?.type ?? type) : type;
    if (activeType === "external_link") {
      if (!url.trim()) {
        newErrors.url =
          "URL é obrigatória para sub-itens do tipo link externo.";
      } else if (!/^https?:\/\//.test(url.trim())) {
        newErrors.url = "Informe uma URL válida, incluindo http:// ou https://";
      }
    }

    // Validate displayOrder
    const orderNum = Number(displayOrder);
    if (!Number.isInteger(orderNum) || orderNum < 0) {
      newErrors.displayOrder = "Ordem deve ser um número inteiro ≥ 0.";
    }

    // Validate sectionId
    if (!sectionId) {
      newErrors.sectionId = "Selecione uma seção pai.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Focus first errored field
      if (newErrors.title) titleRef.current?.focus();
      else if (newErrors.url) urlRef.current?.focus();
      else if (newErrors.displayOrder) displayOrderRef.current?.focus();
      else if (newErrors.sectionId) sectionRef.current?.focus();
      return;
    }

    setErrors({});
    saveMutation.mutate();
  }

  const isSaving = saveMutation.isPending;
  const activeType = mode === "edit" ? (subItem?.type ?? type) : type;

  return (
    <form
      aria-label="Formulário de sub-item"
      onSubmit={handleSubmit}
      noValidate
      style={{
        pointerEvents: isSaving ? "none" : undefined,
        opacity: isSaving ? 0.7 : 1,
      }}
    >
      {/* ─── Form card ──────────────────────────────────── */}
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
      >
        {/* ── Título ── */}
        <Field
          label="Título"
          htmlFor={titleId}
          required
          error={errors.title}
          helper="Entre 2 e 120 caracteres."
        >
          <InputField
            id={titleId}
            ref={titleRef}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            hasError={!!errors.title}
            placeholder="Ex.: Como configurar o ambiente de desenvolvimento"
            autoFocus={mode === "create"}
          />
        </Field>

        {/* ── Tipo ── */}
        {mode === "create" ? (
          <Field label="Tipo" htmlFor={typeId} required error={errors.type}>
            <SelectField
              id={typeId}
              value={type}
              hasError={!!errors.type}
              options={[
                { value: "document", label: "Documento (Markdown)" },
                { value: "external_link", label: "Link externo" },
              ]}
              onChange={(e) => handleTypeChange(e.target.value as SubItemType)}
            />
          </Field>
        ) : (
          /* Edit mode: type is immutable — display as read-only */
          <div>
            <p
              style={{
                fontSize: "0.8125rem",
                fontWeight: 500,
                color: "var(--color-text-primary)",
                marginBottom: "4px",
              }}
            >
              Tipo
            </p>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                height: "28px",
                padding: "0 10px",
                backgroundColor: "var(--color-bg-subtle)",
                border: "1px solid var(--color-border-default)",
                borderRadius: "var(--radius-md)",
                fontSize: "0.8125rem",
                fontWeight: 500,
                color: "var(--color-text-secondary)",
                gap: "6px",
              }}
            >
              {activeType === "document"
                ? "📄 Documento (Markdown)"
                : "🔗 Link externo"}
              <span
                style={{
                  fontSize: "0.75rem",
                  color: "var(--color-text-tertiary)",
                  fontWeight: 400,
                }}
              >
                — imutável
              </span>
            </div>
          </div>
        )}

        {/* ── Conteúdo condicional (crossfade) ── */}
        <div
          id={conditionalRegionId}
          aria-live="polite"
          aria-atomic="true"
          style={{
            opacity: conditionalVisible ? 1 : 0,
            transition: `opacity var(--duration-normal) var(--ease-out)`,
          }}
        >
          {activeType === "document" ? (
            <Field
              label="Conteúdo"
              htmlFor={contentId}
              helper="Suporta Markdown. Conteúdo opcional na criação."
              error={errors.content}
            >
              <MarkdownEditor
                id={contentId}
                value={content}
                onChange={setContent}
                disabled={isSaving}
              />
            </Field>
          ) : (
            <Field label="URL" htmlFor={urlId} required error={errors.url}>
              <InputField
                id={urlId}
                ref={urlRef}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                hasError={!!errors.url}
                type="url"
                placeholder="https://exemplo.com/recurso"
                onBlur={() => {
                  // Real-time URL validation after blur
                  if (url.trim() && !/^https?:\/\//.test(url.trim())) {
                    setErrors((prev) => ({
                      ...prev,
                      url: "Informe uma URL válida, incluindo http:// ou https://",
                    }));
                  } else {
                    setErrors((prev) => ({ ...prev, url: undefined }));
                  }
                }}
              />
            </Field>
          )}
        </div>

        {/* ── Ordem de exibição ── */}
        <Field
          label="Ordem de exibição"
          htmlFor={displayOrderId}
          error={errors.displayOrder}
          helper="Define a posição relativa dentro da seção (0 = primeiro)."
        >
          <InputField
            id={displayOrderId}
            ref={displayOrderRef}
            type="number"
            min={0}
            step={1}
            value={displayOrder}
            onChange={(e) => setDisplayOrder(e.target.value)}
            hasError={!!errors.displayOrder}
            style={{ width: "120px" }}
          />
        </Field>

        {/* ── Seção pai ── */}
        <Field
          label="Seção pai"
          htmlFor={sectionSelectId}
          required
          error={errors.sectionId}
          helper={sectionsLoading ? "Carregando seções…" : undefined}
        >
          <SelectField
            id={sectionSelectId}
            ref={sectionRef}
            value={sectionId}
            hasError={!!errors.sectionId}
            disabled={sectionsLoading}
            options={[
              {
                value: "",
                label: sectionsLoading ? "Carregando…" : "Selecione uma seção",
              },
              ...(sectionsData ?? []).map((s) => ({
                value: s.id,
                label: s.name,
              })),
            ]}
            onChange={(e) => setSectionId(e.target.value)}
          />
        </Field>
      </div>

      {/* ─── Sticky footer ──────────────────────────────────── */}
      <div
        style={{
          position: "sticky",
          bottom: 0,
          zIndex: 10,
          backgroundColor: "var(--color-bg-canvas)",
          borderTop: "1px solid var(--color-border-default)",
          padding: "12px 0",
          marginTop: "24px",
          display: "flex",
          justifyContent: "flex-end",
          gap: "8px",
        }}
      >
        {/* Cancel */}
        <Link
          href="/cms"
          style={{
            height: "32px",
            padding: "0 12px",
            borderRadius: "var(--radius-md)",
            backgroundColor: "transparent",
            color: "var(--color-text-secondary)",
            fontSize: "0.8125rem",
            fontWeight: 500,
            display: "inline-flex",
            alignItems: "center",
            textDecoration: "none",
            border: "none",
            cursor: "pointer",
            transition: `background-color var(--duration-fast) var(--ease-in-out), color var(--duration-fast) var(--ease-in-out)`,
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.backgroundColor = "var(--color-bg-subtle)";
            el.style.color = "var(--color-text-primary)";
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.backgroundColor = "transparent";
            el.style.color = "var(--color-text-secondary)";
          }}
        >
          Cancelar
        </Link>

        {/* Save */}
        <button
          type="submit"
          disabled={isSaving}
          style={{
            height: "32px",
            padding: "0 12px",
            borderRadius: "var(--radius-md)",
            backgroundColor: isSaving
              ? "var(--color-brand-500)"
              : "var(--color-brand-500)",
            color: "var(--color-text-inverse)",
            fontSize: "0.8125rem",
            fontWeight: 500,
            border: "none",
            cursor: isSaving ? "not-allowed" : "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            boxShadow: "var(--shadow-sm)",
            transition: `background-color var(--duration-fast) var(--ease-in-out), box-shadow var(--duration-fast) var(--ease-in-out), transform var(--duration-instant) var(--ease-in)`,
          }}
          onMouseEnter={(e) => {
            if (!isSaving) {
              const el = e.currentTarget as HTMLElement;
              el.style.backgroundColor = "var(--color-brand-600)";
              el.style.boxShadow = "var(--shadow-md)";
            }
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.backgroundColor = "var(--color-brand-500)";
            el.style.boxShadow = "var(--shadow-sm)";
          }}
          onMouseDown={(e) => {
            if (!isSaving) {
              const el = e.currentTarget as HTMLElement;
              el.style.backgroundColor = "var(--color-brand-700)";
              el.style.transform = "scale(0.98)";
              el.style.boxShadow = "none";
            }
          }}
          onMouseUp={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.backgroundColor = "var(--color-brand-500)";
            el.style.transform = "scale(1)";
            el.style.boxShadow = "var(--shadow-sm)";
          }}
          aria-label={isSaving ? "Salvando sub-item…" : "Salvar sub-item"}
        >
          {isSaving && (
            <Loader2
              size={14}
              style={{
                animation: "spin 700ms linear infinite",
              }}
              aria-hidden="true"
            />
          )}
          {isSaving ? "Salvando…" : "Salvar"}
        </button>
      </div>
    </form>
  );
}
