"use client";

import { ChevronUp, ChevronDown } from "lucide-react";

interface ReorderControlsProps {
  onMoveUp: () => void;
  onMoveDown: () => void;
  disableUp: boolean;
  disableDown: boolean;
}

const BTN_SIZE = 24;

function ReorderBtn({
  onClick,
  disabled,
  label,
  children,
}: {
  onClick: () => void;
  disabled: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      style={{
        width: BTN_SIZE,
        height: BTN_SIZE,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "var(--radius-sm)",
        border: "none",
        background: "none",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.3 : 1,
        color: "var(--color-text-secondary)",
        transition: `background-color var(--duration-fast) var(--ease-in-out)`,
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
      {children}
    </button>
  );
}

export function ReorderControls({
  onMoveUp,
  onMoveDown,
  disableUp,
  disableDown,
}: ReorderControlsProps) {
  return (
    <div
      role="group"
      aria-label="Controles de reordenação"
      style={{ display: "inline-flex", alignItems: "center", gap: "2px" }}
    >
      <ReorderBtn
        onClick={onMoveUp}
        disabled={disableUp}
        label="Mover para cima"
      >
        <ChevronUp size={14} aria-hidden />
      </ReorderBtn>
      <ReorderBtn
        onClick={onMoveDown}
        disabled={disableDown}
        label="Mover para baixo"
      >
        <ChevronDown size={14} aria-hidden />
      </ReorderBtn>
    </div>
  );
}
