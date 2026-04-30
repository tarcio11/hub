"use client";

/**
 * MarkdownEditor — Wrapper around @uiw/react-md-editor.
 *
 * Uses dynamic import with ssr:false because react-md-editor relies on
 * browser APIs (window, document) and cannot render server-side.
 *
 * Spec: cms-subitem-editor.md → Componente: MarkdownEditor
 */

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/Skeleton";

/* ─── Lazy-load the editor (browser-only) ─────────────────── */

const MDEditor = dynamic(
  () => import("@uiw/react-md-editor").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          border: "1px solid var(--color-border-default)",
          borderRadius: "var(--radius-md)",
          overflow: "hidden",
        }}
        aria-label="Carregando editor de Markdown…"
      >
        {/* Toolbar skeleton */}
        <Skeleton
          style={{
            height: "40px",
            borderRadius: 0,
            borderBottom: "1px solid var(--color-border-default)",
          }}
        />
        {/* Content area skeleton */}
        <Skeleton style={{ height: "360px", borderRadius: 0 }} />
      </div>
    ),
  },
);

/* ─── Props ────────────────────────────────────────────────── */

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  /** Field id — used to wire up aria-labelledby from parent <label> */
  id?: string;
  disabled?: boolean;
}

/* ─── Component ────────────────────────────────────────────── */

export function MarkdownEditor({
  value,
  onChange,
  id,
  disabled,
}: MarkdownEditorProps) {
  return (
    <div
      id={id}
      data-color-mode="light"
      style={
        {
          /* Override react-md-editor defaults with design tokens */
          "--md-editor-border-color": "var(--color-border-default)",
          "--md-editor-border-radius": "var(--radius-md)",
        } as React.CSSProperties
      }
    >
      <MDEditor
        value={value}
        onChange={(val) => onChange(val ?? "")}
        preview="live"
        aria-label="Editor de conteúdo Markdown"
        height={400}
        style={
          {
            minHeight: "400px",
            border: "1px solid var(--color-border-default)",
            borderRadius: "var(--radius-md)",
            fontFamily: "var(--font-sans)",
            opacity: disabled ? 0.6 : 1,
            pointerEvents: disabled ? "none" : undefined,
            /* Toolbar */
            "--color-canvas-default": "var(--color-bg-default)",
            "--color-canvas-subtle": "var(--color-bg-subtle)",
            "--color-border-default": "var(--color-border-default)",
            "--color-fg-default": "var(--color-text-primary)",
            "--color-fg-muted": "var(--color-text-secondary)",
          } as React.CSSProperties
        }
        textareaProps={{
          "aria-label": "Editor de conteúdo Markdown",
          style: {
            fontFamily: "var(--font-mono)",
            fontSize: "0.8125rem",
          },
        }}
      />

      {/* Scoped CSS overrides for react-md-editor to match design tokens */}
      <style>{`
        [data-color-mode="light"] .w-md-editor {
          border: 1px solid var(--color-border-default);
          border-radius: var(--radius-md);
          box-shadow: none;
        }
        [data-color-mode="light"] .w-md-editor-toolbar {
          background-color: var(--color-bg-subtle);
          border-bottom: 1px solid var(--color-border-default);
          height: 40px;
          min-height: 40px;
          padding: 0 8px;
        }
        [data-color-mode="light"] .w-md-editor-toolbar ul > li > button {
          width: 28px;
          height: 28px;
          border-radius: var(--radius-md);
          color: var(--color-text-secondary);
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        [data-color-mode="light"] .w-md-editor-toolbar ul > li > button:hover {
          background-color: var(--color-bg-muted);
          color: var(--color-text-primary);
        }
        [data-color-mode="light"] .w-md-editor-text-input,
        [data-color-mode="light"] .w-md-editor-input textarea {
          font-family: var(--font-mono) !important;
          font-size: 0.8125rem !important;
          color: var(--color-text-primary);
          background-color: var(--color-bg-default);
          caret-color: var(--color-brand-500);
        }
        [data-color-mode="light"] .wmde-markdown {
          font-family: var(--font-sans);
          font-size: 0.875rem;
          color: var(--color-text-primary);
          background-color: var(--color-bg-subtle);
          padding: 16px;
        }
        [data-color-mode="light"] .w-md-editor-preview {
          background-color: var(--color-bg-subtle);
        }
        [data-color-mode="light"] .w-md-editor-bar {
          background-color: var(--color-border-default);
        }
      `}</style>
    </div>
  );
}
