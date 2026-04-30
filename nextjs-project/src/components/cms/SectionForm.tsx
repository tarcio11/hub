"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Loader2 } from "lucide-react";
import { z } from "zod";
import { apiFetch } from "@/lib/api";
import { useToastStore } from "@/stores/toast";
import { ColorPicker } from "@/components/cms/ColorPicker";
import { SubItemListItemCms } from "@/components/cms/SubItemListItemCms";
import { ConfirmDialog } from "@/components/cms/ConfirmDialog";
import type { Section, SubItem } from "@/lib/types";

/* ─── Zod schema ──────────────────────────────────────────── */

const sectionSchema = z.object({
  name: z
    .string()
    .min(2, "Nome deve ter pelo menos 2 caracteres.")
    .max(60, "Nome deve ter no máximo 60 caracteres.")
    .refine((v) => v.trim().length > 0, "Nome não pode ser vazio."),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Cor inválida. Use o formato #RRGGBB."),
  description: z
    .string()
    .max(255, "Descrição deve ter no máximo 255 caracteres.")
    .optional(),
  status: z.enum(["active", "inactive"]),
  displayOrder: z
    .number({ invalid_type_error: "Ordem deve ser um número." })
    .int("Ordem deve ser um número inteiro.")
    .min(0, "Ordem deve ser 0 ou maior."),
});

type SectionFields = z.infer<typeof sectionSchema>;
type FieldErrors = Partial<Record<keyof SectionFields, string>>;

/* ─── Slug utility ─────────────────────────────────────────── */

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/* ─── Inline field helper ──────────────────────────────────── */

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
  const helperId = `${htmlFor}-helper`;
  const errorId = `${htmlFor}-error`;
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

      {/* Inject aria-describedby and aria-invalid into child via wrapper */}
      <div
        id={`${htmlFor}-wrapper`}
        aria-describedby={error ? errorId : helper ? helperId : undefined}
      >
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

/* ─── Input component ─────────────────────────────────────── */

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  error?: boolean;
}

function InputField({ id, error, style, ...props }: InputFieldProps) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      id={id}
      aria-invalid={error ? "true" : undefined}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        width: "100%",
        height: "36px",
        padding: "0 12px",
        fontSize: "0.875rem",
        fontWeight: 400,
        fontFamily: "var(--font-sans)",
        color: "var(--color-text-primary)",
        backgroundColor: error
          ? "var(--color-error-bg)"
          : "var(--color-bg-default)",
        border: `1px solid ${
          error
            ? "var(--color-error-border)"
            : focused
              ? "var(--color-border-focus)"
              : "var(--color-border-default)"
        }`,
        borderRadius: "var(--radius-sm)",
        boxShadow: focused && !error ? "var(--shadow-inner)" : "none",
        outline: "none",
        boxSizing: "border-box",
        transition: `border-color var(--duration-fast) var(--ease-in-out), box-shadow var(--duration-fast) var(--ease-in-out)`,
        ...style,
      }}
      {...props}
    />
  );
}

/* ─── Textarea component ──────────────────────────────────── */

interface TextareaFieldProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  error?: boolean;
  maxChars?: number;
  currentLength?: number;
}

function TextareaField({
  id,
  error,
  maxChars,
  currentLength,
  style,
  ...props
}: TextareaFieldProps) {
  const [focused, setFocused] = useState(false);
  const pct = maxChars && currentLength != null ? currentLength / maxChars : 0;
  const counterColor =
    pct >= 1
      ? "var(--color-error-text)"
      : pct >= 0.8
        ? "var(--color-warning-text)"
        : "var(--color-text-tertiary)";

  return (
    <div>
      <textarea
        id={id}
        aria-invalid={error ? "true" : undefined}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width: "100%",
          minHeight: "96px",
          padding: "12px",
          fontSize: "0.875rem",
          fontWeight: 400,
          fontFamily: "var(--font-sans)",
          color: "var(--color-text-primary)",
          backgroundColor: error
            ? "var(--color-error-bg)"
            : "var(--color-bg-default)",
          border: `1px solid ${
            error
              ? "var(--color-error-border)"
              : focused
                ? "var(--color-border-focus)"
                : "var(--color-border-default)"
          }`,
          borderRadius: "var(--radius-sm)",
          boxShadow: focused && !error ? "var(--shadow-inner)" : "none",
          outline: "none",
          resize: "vertical",
          boxSizing: "border-box",
          lineHeight: "1.5",
          transition: `border-color var(--duration-fast) var(--ease-in-out), box-shadow var(--duration-fast) var(--ease-in-out)`,
          ...style,
        }}
        {...props}
      />
      {maxChars != null && currentLength != null && (
        <div style={{ textAlign: "right", marginTop: "4px" }}>
          <span style={{ fontSize: "0.75rem", color: counterColor }}>
            {currentLength}/{maxChars}
          </span>
        </div>
      )}
    </div>
  );
}

/* ─── Select component (native, styled) ───────────────────── */

interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  error?: boolean;
  options: { value: string; label: string }[];
}

function SelectField({
  id,
  error,
  options,
  style,
  ...props
}: SelectFieldProps) {
  const [focused, setFocused] = useState(false);
  return (
    <select
      id={id}
      aria-invalid={error ? "true" : undefined}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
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
          error
            ? "var(--color-error-border)"
            : focused
              ? "var(--color-border-focus)"
              : "var(--color-border-default)"
        }`,
        borderRadius: "var(--radius-sm)",
        boxShadow: focused && !error ? "var(--shadow-inner)" : "none",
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
}

/* ─── Props ───────────────────────────────────────────────── */

interface SectionFormProps {
  /** Edit mode — section data already loaded */
  section?: Section & { subItems?: SubItem[] };
  /** Create mode — no section data */
  mode: "create" | "edit";
}

/* ─── Component ────────────────────────────────────────────── */

export function SectionForm({ section, mode }: SectionFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  // Field state
  const [name, setName] = useState(section?.name ?? "");
  const [slug, setSlug] = useState(section?.slug ?? "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [color, setColor] = useState(section?.color ?? "#5E6AD2");
  const [description, setDescription] = useState(section?.description ?? "");
  const [status, setStatus] = useState<"active" | "inactive">(
    section?.status ?? "active",
  );
  const [displayOrder, setDisplayOrder] = useState<string>(
    section?.displayOrder != null ? String(section.displayOrder) : "0",
  );
  const [errors, setErrors] = useState<FieldErrors>({});

  // Sub-items state (edit mode)
  const [subItems, setSubItems] = useState<SubItem[]>(section?.subItems ?? []);
  const [removingSubItemId, setRemovingSubItemId] = useState<string | null>(
    null,
  );
  const [subItemToDelete, setSubItemToDelete] = useState<SubItem | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  // IDs for aria
  const nameId = useId();
  const slugId = useId();
  const colorId = useId();
  const descriptionId = useId();
  const statusId = useId();
  const displayOrderId = useId();

  // Refs for first-error focus
  const nameRef = useRef<HTMLInputElement>(null);
  const slugRef = useRef<HTMLInputElement>(null);
  const colorRef = useRef<HTMLDivElement>(null);
  const displayOrderRef = useRef<HTMLInputElement>(null);

  // Auto-generate slug from name (only if not manually edited)
  useEffect(() => {
    if (!slugManuallyEdited) {
      setSlug(toSlug(name));
    }
  }, [name, slugManuallyEdited]);

  /* ─── Save mutation ─────────────────────────────────────── */

  const saveMutation = useMutation({
    mutationFn: async (data: SectionFields) => {
      if (mode === "create") {
        return apiFetch("/sections", {
          method: "POST",
          body: JSON.stringify({
            name: data.name,
            color: data.color,
            description: data.description,
          }),
        });
      } else {
        return apiFetch(`/sections/${section!.id}`, {
          method: "PATCH",
          body: JSON.stringify(data),
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sections"] });
      queryClient.invalidateQueries({ queryKey: ["sections", "all"] });
      if (mode === "edit" && section?.id) {
        queryClient.invalidateQueries({ queryKey: ["section", section.id] });
      }
      addToast({ variant: "success", message: "Seção salva com sucesso." });
      setTimeout(() => router.push("/cms"), 500);
    },
    onError: (err: unknown) => {
      const apiErr = err as {
        statusCode?: number;
        message?: string;
        field?: string;
      };
      // 409 conflict — name already exists
      if (apiErr?.statusCode === 409) {
        setErrors({ name: "Já existe uma seção com esse nome." });
        nameRef.current?.focus();
      } else {
        addToast({
          variant: "error",
          message: "Erro ao salvar seção. Tente novamente.",
        });
      }
    },
  });

  /* ─── Delete sub-item mutation ─────────────────────────── */

  const deleteSubItemMutation = useMutation({
    mutationFn: async (id: string) =>
      apiFetch(`/sub-items/${id}`, { method: "DELETE" }),
    onSuccess: (_, id) => {
      // Animate out first, then remove from list
      setRemovingSubItemId(id);
      setTimeout(() => {
        setSubItems((prev) => prev.filter((si) => si.id !== id));
        setRemovingSubItemId(null);
        if (section?.id) {
          queryClient.invalidateQueries({ queryKey: ["section", section.id] });
        }
      }, 350); // matches duration-slow
      addToast({ variant: "success", message: "Sub-item removido." });
    },
    onError: () => {
      addToast({
        variant: "error",
        message: "Erro ao remover sub-item. Tente novamente.",
      });
    },
  });

  /* ─── Reorder sub-item mutation ────────────────────────── */

  const reorderMutation = useMutation({
    mutationFn: async (orderedIds: string[]) =>
      apiFetch("/sub-items/reorder", {
        method: "PUT",
        body: JSON.stringify({ ids: orderedIds }),
      }),
    onError: () => {
      addToast({ variant: "error", message: "Erro ao reordenar sub-itens." });
    },
  });

  /* ─── Handlers ──────────────────────────────────────────── */

  function handleSlugChange(value: string) {
    setSlugManuallyEdited(true);
    setSlug(value);
  }

  function handleMoveUp(id: string) {
    setSubItems((prev) => {
      const idx = prev.findIndex((si) => si.id === id);
      if (idx <= 0) return prev;
      const next = [...prev];
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      reorderMutation.mutate(next.map((si) => si.id));
      return next;
    });
  }

  function handleMoveDown(id: string) {
    setSubItems((prev) => {
      const idx = prev.findIndex((si) => si.id === id);
      if (idx < 0 || idx >= prev.length - 1) return prev;
      const next = [...prev];
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      reorderMutation.mutate(next.map((si) => si.id));
      return next;
    });
  }

  function handleDeleteRequest(subItem: SubItem) {
    setSubItemToDelete(subItem);
    setIsConfirmOpen(true);
  }

  function handleConfirmDelete() {
    if (!subItemToDelete) return;
    deleteSubItemMutation.mutate(subItemToDelete.id);
    setIsConfirmOpen(false);
    setSubItemToDelete(null);
  }

  function handleEditSubItem(id: string) {
    router.push(`/cms/sub-items/${id}`);
  }

  /* ─── Form submit ────────────────────────────────────────── */

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const raw = {
      name: name.trim(),
      color,
      description: description.trim() || undefined,
      status,
      displayOrder: Number(displayOrder),
    };

    const parsed = sectionSchema.safeParse(raw);

    if (!parsed.success) {
      const fieldErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof SectionFields;
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);

      // Focus first errored field
      if (fieldErrors.name) nameRef.current?.focus();
      else if (fieldErrors.color) colorRef.current?.focus();
      else if (fieldErrors.displayOrder) displayOrderRef.current?.focus();
      return;
    }

    setErrors({});
    saveMutation.mutate(parsed.data);
  }

  const isSaving = saveMutation.isPending;

  return (
    <>
      <form
        aria-label="Formulário de seção"
        onSubmit={handleSubmit}
        style={{
          pointerEvents: isSaving ? "none" : undefined,
          opacity: isSaving ? 0.7 : 1,
        }}
        noValidate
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
          {/* Name */}
          <Field label="Nome" htmlFor={nameId} required error={errors.name}>
            <InputField
              id={nameId}
              ref={nameRef}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Produto, Engenharia, Design…"
              error={!!errors.name}
              aria-required="true"
              aria-describedby={errors.name ? `${nameId}-error` : undefined}
              aria-invalid={!!errors.name}
              maxLength={60}
              autoFocus={mode === "create"}
            />
          </Field>

          {/* Slug */}
          <Field
            label="Slug"
            htmlFor={slugId}
            helper="Gerado automaticamente a partir do nome. Editável."
            error={
              errors.name && slug === ""
                ? "Slug não pode ser vazio."
                : undefined
            }
          >
            <InputField
              id={slugId}
              ref={slugRef}
              value={slug}
              onChange={(e) => handleSlugChange(e.target.value)}
              placeholder="ex: produto, engenharia"
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.8125rem",
                color: "var(--color-text-secondary)",
              }}
            />
          </Field>

          {/* Color */}
          <Field
            label="Cor identificadora"
            htmlFor={`${colorId}-hex-input`}
            required
            error={errors.color}
          >
            <div ref={colorRef}>
              <ColorPicker
                value={color}
                onChange={setColor}
                error={errors.color}
                id={`${colorId}-hex-input`}
              />
            </div>
          </Field>

          {/* Description */}
          <Field label="Descrição" htmlFor={descriptionId}>
            <TextareaField
              id={descriptionId}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva brevemente o propósito desta seção…"
              maxLength={255}
              maxChars={255}
              currentLength={description.length}
            />
          </Field>

          {/* Status */}
          <Field label="Status" htmlFor={statusId} required>
            <SelectField
              id={statusId}
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "active" | "inactive")
              }
              options={[
                { value: "active", label: "Ativo" },
                { value: "inactive", label: "Inativo" },
              ]}
            />
          </Field>

          {/* Display Order */}
          <Field
            label="Ordem de exibição"
            htmlFor={displayOrderId}
            required
            error={errors.displayOrder}
            helper="Número que determina a posição na lista (0 = primeiro)."
          >
            <InputField
              id={displayOrderId}
              ref={displayOrderRef}
              type="number"
              min={0}
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
              error={!!errors.displayOrder}
              aria-describedby={
                errors.displayOrder
                  ? `${displayOrderId}-error`
                  : `${displayOrderId}-helper`
              }
              style={{ width: "120px" }}
            />
          </Field>
        </div>

        {/* ─── Sub-items section (edit mode only) ─────────── */}
        {mode === "edit" && (
          <div style={{ marginTop: "32px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "12px",
              }}
            >
              <h2
                style={{
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  color: "var(--color-text-primary)",
                  margin: 0,
                }}
              >
                Sub-itens
              </h2>
              <Link
                href={`/cms/sub-items/new?sectionId=${section?.id}`}
                aria-label="Adicionar novo sub-item"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  height: "28px",
                  padding: "0 10px",
                  borderRadius: "var(--radius-md)",
                  backgroundColor: "var(--color-brand-500)",
                  color: "var(--color-text-inverse)",
                  fontSize: "0.8125rem",
                  fontWeight: 500,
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
                  el.style.transform = "scale(0.98)";
                }}
                onMouseUp={(e) => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.transform = "scale(1)";
                }}
              >
                <Plus size={13} aria-hidden />
                Adicionar
              </Link>
            </div>

            {subItems.length === 0 ? (
              <div
                style={{
                  padding: "24px 16px",
                  border: "1px dashed var(--color-border-default)",
                  borderRadius: "var(--radius-lg)",
                  textAlign: "center",
                }}
              >
                <p
                  style={{
                    fontSize: "0.875rem",
                    color: "var(--color-text-secondary)",
                    margin: 0,
                  }}
                >
                  Nenhum sub-item ainda.{" "}
                  <Link
                    href={`/cms/sub-items/new?sectionId=${section?.id}`}
                    style={{
                      color: "var(--color-text-brand)",
                      textDecoration: "underline",
                    }}
                  >
                    Adicione o primeiro
                  </Link>
                  .
                </p>
              </div>
            ) : (
              <ul
                role="list"
                aria-label="Sub-itens desta seção"
                style={{ listStyle: "none", margin: 0, padding: 0 }}
              >
                {subItems.map((si, idx) => (
                  <SubItemListItemCms
                    key={si.id}
                    subItem={si}
                    isFirst={idx === 0}
                    isLast={idx === subItems.length - 1}
                    isRemoving={removingSubItemId === si.id}
                    animationDelay={idx * 30}
                    onEdit={handleEditSubItem}
                    onDeleteRequest={handleDeleteRequest}
                    onMoveUp={handleMoveUp}
                    onMoveDown={handleMoveDown}
                  />
                ))}
              </ul>
            )}
          </div>
        )}

        {/* ─── Sticky footer ──────────────────────────────── */}
        <div
          style={{
            position: "sticky",
            bottom: 0,
            marginTop: "24px",
            padding: "12px 0",
            borderTop: "1px solid var(--color-border-muted)",
            backgroundColor: "rgba(255,255,255,0.85)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: "8px",
          }}
        >
          <CancelButton href="/cms" disabled={isSaving} />
          <SaveButton isLoading={isSaving} />
        </div>
      </form>

      {/* Confirm delete sub-item dialog */}
      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title="Remover sub-item"
        description={
          subItemToDelete
            ? `Tem certeza que deseja remover o sub-item "${subItemToDelete.title}"? Esta ação é permanente.`
            : "Tem certeza que deseja remover este sub-item?"
        }
        confirmLabel="Remover"
        cancelLabel="Cancelar"
        onConfirm={handleConfirmDelete}
        isLoading={deleteSubItemMutation.isPending}
      />
    </>
  );
}

/* ─── Cancel button ─────────────────────────────────────── */

function CancelButton({ href, disabled }: { href: string; disabled: boolean }) {
  return (
    <Link
      href={href}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      style={{
        height: "32px",
        padding: "0 12px",
        display: "inline-flex",
        alignItems: "center",
        borderRadius: "var(--radius-md)",
        fontSize: "0.8125rem",
        fontWeight: 500,
        color: disabled
          ? "var(--color-text-disabled)"
          : "var(--color-text-secondary)",
        backgroundColor: "transparent",
        textDecoration: "none",
        border: "1px solid transparent",
        cursor: disabled ? "not-allowed" : "pointer",
        transition: `background-color var(--duration-fast) var(--ease-in-out), color var(--duration-fast) var(--ease-in-out)`,
        pointerEvents: disabled ? "none" : undefined,
      }}
      onMouseEnter={(e) => {
        if (!disabled)
          (e.currentTarget as HTMLElement).style.backgroundColor =
            "var(--color-bg-subtle)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
      }}
    >
      Cancelar
    </Link>
  );
}

/* ─── Save button ─────────────────────────────────────────── */

function SaveButton({ isLoading }: { isLoading: boolean }) {
  return (
    <button
      type="submit"
      disabled={isLoading}
      aria-label={isLoading ? "Salvando…" : "Salvar seção"}
      style={{
        height: "32px",
        padding: "0 16px",
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        borderRadius: "var(--radius-md)",
        border: "none",
        backgroundColor: "var(--color-brand-500)",
        color: isLoading ? "transparent" : "var(--color-text-inverse)",
        fontSize: "0.8125rem",
        fontWeight: 500,
        cursor: isLoading ? "not-allowed" : "pointer",
        boxShadow: "var(--shadow-sm)",
        transition: `background-color var(--duration-fast) var(--ease-in-out), box-shadow var(--duration-fast) var(--ease-in-out), transform var(--duration-instant) var(--ease-in)`,
        position: "relative",
      }}
      onMouseEnter={(e) => {
        if (!isLoading) {
          (e.currentTarget as HTMLElement).style.backgroundColor =
            "var(--color-brand-600)";
          (e.currentTarget as HTMLElement).style.boxShadow = "var(--shadow-md)";
        }
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.backgroundColor =
          "var(--color-brand-500)";
        (e.currentTarget as HTMLElement).style.boxShadow = "var(--shadow-sm)";
      }}
      onMouseDown={(e) => {
        if (!isLoading) {
          (e.currentTarget as HTMLElement).style.backgroundColor =
            "var(--color-brand-700)";
          (e.currentTarget as HTMLElement).style.transform = "scale(0.98)";
          (e.currentTarget as HTMLElement).style.boxShadow = "none";
        }
      }}
      onMouseUp={(e) => {
        (e.currentTarget as HTMLElement).style.transform = "scale(1)";
      }}
    >
      {isLoading && (
        <Loader2
          size={16}
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            margin: "auto",
            color: "var(--color-text-inverse)",
            animation: "spin 700ms linear infinite",
          }}
        />
      )}
      Salvar
    </button>
  );
}
