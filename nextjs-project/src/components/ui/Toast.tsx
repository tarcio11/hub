"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  X,
  type LucideProps,
} from "lucide-react";
import {
  useToastStore,
  type ToastItem,
  type ToastVariant,
} from "@/stores/toast";

/* ─── Token maps ─────────────────────────────────────────────── */

const variantConfig: Record<
  ToastVariant,
  {
    icon: React.ComponentType<LucideProps>;
    borderColor: string;
    iconColor: string;
  }
> = {
  success: {
    icon: CheckCircle,
    borderColor: "var(--color-success-border)",
    iconColor: "var(--color-success-text)",
  },
  error: {
    icon: XCircle,
    borderColor: "var(--color-error-border)",
    iconColor: "var(--color-error-text)",
  },
  warning: {
    icon: AlertTriangle,
    borderColor: "var(--color-warning-border)",
    iconColor: "var(--color-warning-text)",
  },
  info: {
    icon: Info,
    borderColor: "var(--color-info-border)",
    iconColor: "var(--color-info-text)",
  },
};

/* ─── Single Toast ────────────────────────────────────────────── */

function Toast({ toast }: { toast: ToastItem }) {
  const dismissToast = useToastStore((s) => s.dismissToast);
  const [exiting, setExiting] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const config = variantConfig[toast.variant];
  const Icon = config.icon;

  const startDismiss = () => {
    setExiting(true);
    // wait for exit animation before removing from store
    setTimeout(() => dismissToast(toast.id), 200);
  };

  const startTimer = () => {
    timerRef.current = setTimeout(startDismiss, 4000);
  };

  const clearTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  useEffect(() => {
    startTimer();
    return clearTimer;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      onMouseEnter={clearTimer}
      onMouseLeave={startTimer}
      style={{
        minWidth: "320px",
        maxWidth: "400px",
        padding: "12px 16px",
        borderRadius: "var(--radius-lg)",
        boxShadow: "var(--shadow-xl)",
        backgroundColor: "var(--color-bg-elevated)",
        borderLeft: `4px solid ${config.borderColor}`,
        position: "relative",
        overflow: "hidden",
        animation: exiting
          ? `toast-exit var(--duration-normal) var(--ease-in) forwards`
          : `toast-enter var(--duration-slow) var(--ease-spring) forwards`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <Icon
          size={16}
          aria-hidden={true}
          style={{ color: config.iconColor, flexShrink: 0 }}
        />
        <p
          style={{
            flex: 1,
            fontSize: "0.875rem",
            fontWeight: 500,
            color: "var(--color-text-primary)",
          }}
        >
          {toast.message}
        </p>
        <button
          onClick={startDismiss}
          aria-label="Fechar notificação"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "20px",
            height: "20px",
            borderRadius: "var(--radius-sm)",
            color: "var(--color-text-tertiary)",
            background: "none",
            border: "none",
            cursor: "pointer",
            transition: `color var(--duration-fast) var(--ease-in-out)`,
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.color =
              "var(--color-text-primary)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.color =
              "var(--color-text-tertiary)";
          }}
        >
          <X size={14} aria-hidden />
        </button>
      </div>

      {/* Progress bar */}
      {!exiting && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            height: "2px",
            backgroundColor: config.borderColor,
            animation: "toast-progress 4000ms linear forwards",
          }}
        />
      )}
    </div>
  );
}

/* ─── Toast Container (bottom-right viewport) ────────────────── */

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-label="Notificações"
      style={{
        position: "fixed",
        bottom: "24px",
        right: "24px",
        zIndex: 999,
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        alignItems: "flex-end",
        pointerEvents: "none",
      }}
    >
      {toasts.map((t) => (
        <div key={t.id} style={{ pointerEvents: "auto" }}>
          <Toast toast={t} />
        </div>
      ))}
    </div>
  );
}
