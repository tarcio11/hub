"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/* ─── Predefined palette ────────────────────────────────────── */

const PALETTE = [
  "#EF4444",
  "#F97316",
  "#EAB308",
  "#22C55E",
  "#10B981",
  "#14B8A6",
  "#06B6D4",
  "#3B82F6",
  "#6366F1",
  "#8B5CF6",
  "#A855F7",
  "#EC4899",
  "#F43F5E",
  "#64748B",
  "#6B7280",
  "#374151",
] as const;

const HEX_RE = /^#[0-9A-Fa-f]{6}$/;

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  error?: string;
  id?: string;
}

export function ColorPicker({ value, onChange, error, id }: ColorPickerProps) {
  const hexInputId = id ?? "color-hex-input";
  const errorId = `${hexInputId}-error`;

  function handleSwatchClick(color: string) {
    onChange(color);
  }

  function handleHexChange(raw: string) {
    const trimmed = raw.trim();
    // Allow typing freely; only commit to parent when valid
    if (HEX_RE.test(trimmed)) {
      onChange(trimmed.toUpperCase());
    }
  }

  return (
    <div>
      {/* Swatch grid */}
      <div
        role="radiogroup"
        aria-label="Escolha uma cor"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(10, 24px)",
          gap: "6px",
          marginBottom: "10px",
        }}
      >
        {PALETTE.map((color) => {
          const isSelected = value.toUpperCase() === color.toUpperCase();
          return (
            <button
              key={color}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`Cor ${color}`}
              onClick={() => handleSwatchClick(color)}
              style={{
                width: "24px",
                height: "24px",
                borderRadius: "var(--radius-sm)",
                backgroundColor: color,
                border: "none",
                cursor: "pointer",
                position: "relative",
                outline: "none",
                transition: `transform var(--duration-fast) var(--ease-spring), box-shadow var(--duration-fast) var(--ease-in-out)`,
                boxShadow: isSelected
                  ? `0 0 0 2px #fff, 0 0 0 4px var(--color-brand-500)`
                  : "0 0 0 1px rgba(0,0,0,0.12)",
                transform: isSelected ? "scale(1.1)" : "scale(1)",
              }}
              onMouseEnter={(e) => {
                if (!isSelected)
                  (e.currentTarget as HTMLElement).style.transform =
                    "scale(1.08)";
              }}
              onMouseLeave={(e) => {
                if (!isSelected)
                  (e.currentTarget as HTMLElement).style.transform = "scale(1)";
              }}
              onFocus={(e) => {
                (e.currentTarget as HTMLElement).style.boxShadow = isSelected
                  ? `0 0 0 2px #fff, 0 0 0 4px var(--color-brand-500)`
                  : `0 0 0 2px #fff, 0 0 0 4px rgba(94,106,210,0.6)`;
              }}
              onBlur={(e) => {
                (e.currentTarget as HTMLElement).style.boxShadow = isSelected
                  ? `0 0 0 2px #fff, 0 0 0 4px var(--color-brand-500)`
                  : "0 0 0 1px rgba(0,0,0,0.12)";
              }}
            >
              {isSelected && (
                <Check
                  size={12}
                  aria-hidden
                  style={{
                    position: "absolute",
                    inset: 0,
                    margin: "auto",
                    color: "#fff",
                    strokeWidth: 3,
                    filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.3))",
                  }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Hex input row */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        {/* Color preview */}
        <span
          aria-hidden="true"
          style={{
            display: "inline-block",
            width: "20px",
            height: "20px",
            borderRadius: "var(--radius-xs)",
            backgroundColor: HEX_RE.test(value) ? value : "#e5e7eb",
            border: "1px solid var(--color-border-default)",
            flexShrink: 0,
          }}
        />

        <input
          id={hexInputId}
          type="text"
          defaultValue={value}
          key={value} // re-mount when swatch selected to sync input display
          maxLength={7}
          placeholder="#000000"
          aria-label="Cor em hexadecimal"
          aria-describedby={error ? errorId : undefined}
          aria-invalid={!!error}
          onChange={(e) => handleHexChange(e.target.value)}
          style={{
            width: "96px",
            height: "28px",
            padding: "0 8px",
            fontFamily: "var(--font-mono)",
            fontSize: "0.75rem",
            fontWeight: 400,
            border: `1px solid ${error ? "var(--color-error-border)" : "var(--color-border-default)"}`,
            borderRadius: "var(--radius-sm)",
            backgroundColor: error
              ? "var(--color-error-bg)"
              : "var(--color-bg-default)",
            color: "var(--color-text-primary)",
            outline: "none",
            textTransform: "uppercase",
            transition: `border-color var(--duration-fast) var(--ease-in-out), box-shadow var(--duration-fast) var(--ease-in-out)`,
          }}
          onFocus={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor =
              "var(--color-border-focus)";
            (e.currentTarget as HTMLElement).style.boxShadow =
              "var(--shadow-inner)";
          }}
          onBlur={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor = error
              ? "var(--color-error-border)"
              : "var(--color-border-default)";
            (e.currentTarget as HTMLElement).style.boxShadow = "none";
            // also call onChange on blur if valid
            const v = (e.currentTarget as HTMLInputElement).value.trim();
            if (HEX_RE.test(v)) onChange(v.toUpperCase());
          }}
          className={cn("font-mono")}
        />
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
    </div>
  );
}
