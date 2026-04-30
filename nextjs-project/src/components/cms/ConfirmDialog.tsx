"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { AlertTriangle } from "lucide-react";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  isLoading?: boolean;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  onConfirm,
  isLoading = false,
}: ConfirmDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        {/* Overlay */}
        <Dialog.Overlay
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "var(--color-bg-overlay)",
            backdropFilter: "blur(2px)",
            zIndex: 50,
            animation: open
              ? `fade-in var(--duration-slow) var(--ease-out) forwards`
              : undefined,
          }}
        />

        {/* Content */}
        <Dialog.Content
          aria-modal="true"
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "480px",
            maxWidth: "calc(100vw - 48px)",
            backgroundColor: "var(--color-bg-default)",
            borderRadius: "var(--radius-xl)",
            boxShadow: "var(--shadow-xl)",
            padding: "24px",
            zIndex: 50,
            animation: `dialog-enter var(--duration-slow) var(--ease-spring) forwards`,
            outline: "none",
          }}
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          {/* Icon + Title row */}
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "12px",
              marginBottom: "8px",
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "36px",
                height: "36px",
                borderRadius: "var(--radius-full)",
                backgroundColor: "var(--color-error-bg)",
                flexShrink: 0,
              }}
            >
              <AlertTriangle
                size={18}
                aria-hidden
                style={{ color: "var(--color-error-text)" }}
              />
            </span>

            <Dialog.Title
              style={{
                fontSize: "1rem",
                fontWeight: 600,
                lineHeight: "1.5",
                color: "var(--color-text-primary)",
                paddingTop: "6px",
              }}
            >
              {title}
            </Dialog.Title>
          </div>

          <Dialog.Description
            style={{
              fontSize: "0.875rem",
              lineHeight: "1.5",
              color: "var(--color-text-secondary)",
              marginBottom: "24px",
              paddingLeft: "48px",
            }}
          >
            {description}
          </Dialog.Description>

          {/* Footer */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "8px",
            }}
          >
            {/* Cancel */}
            <Dialog.Close asChild>
              <button
                disabled={isLoading}
                style={{
                  height: "32px",
                  padding: "0 12px",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--color-border-default)",
                  backgroundColor: "var(--color-bg-default)",
                  color: "var(--color-text-primary)",
                  fontSize: "0.8125rem",
                  fontWeight: 500,
                  cursor: isLoading ? "not-allowed" : "pointer",
                  opacity: isLoading ? 0.5 : 1,
                  transition: `background-color var(--duration-fast) var(--ease-in-out)`,
                }}
                onMouseEnter={(e) => {
                  if (!isLoading)
                    (e.currentTarget as HTMLElement).style.backgroundColor =
                      "var(--color-bg-subtle)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor =
                    "var(--color-bg-default)";
                }}
              >
                {cancelLabel}
              </button>
            </Dialog.Close>

            {/* Confirm (danger) */}
            <button
              onClick={onConfirm}
              disabled={isLoading}
              aria-busy={isLoading}
              style={{
                height: "32px",
                padding: "0 12px",
                borderRadius: "var(--radius-md)",
                border: "none",
                backgroundColor: "#DC2626",
                color: "var(--color-text-inverse)",
                fontSize: "0.8125rem",
                fontWeight: 500,
                cursor: isLoading ? "not-allowed" : "pointer",
                opacity: isLoading ? 0.7 : 1,
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                transition: `background-color var(--duration-fast) var(--ease-in-out), transform var(--duration-instant) var(--ease-in)`,
                boxShadow: "var(--shadow-sm)",
              }}
              onMouseEnter={(e) => {
                if (!isLoading)
                  (e.currentTarget as HTMLElement).style.backgroundColor =
                    "#B91C1C";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor =
                  "#DC2626";
              }}
              onMouseDown={(e) => {
                (e.currentTarget as HTMLElement).style.transform =
                  "scale(0.98)";
              }}
              onMouseUp={(e) => {
                (e.currentTarget as HTMLElement).style.transform = "scale(1)";
              }}
            >
              {isLoading && (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  style={{ animation: "spin 700ms linear infinite" }}
                  aria-hidden
                >
                  <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                  <path d="M12 2a10 10 0 0 1 10 10" />
                </svg>
              )}
              {confirmLabel}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
