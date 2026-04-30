import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Página não encontrada",
};

export default function NotFound() {
  return (
    /*
     * Fixed overlay covers the entire viewport (including the sidebar
     * inherited from the root layout), creating the intended full-page
     * centered experience specified in the design.
     */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: "var(--color-bg-canvas)" }}
    >
      <div className="flex flex-col items-center px-6 text-center">
        {/* ── "404" code — decorative, excluded from accessibility tree ── */}
        <p
          aria-hidden="true"
          className="font-bold"
          style={{
            fontSize: "2.25rem" /* text-4xl — 36px per token scale */,
            lineHeight: "2.5rem",
            color: "var(--color-text-tertiary)",
            marginBottom: "0.5rem" /* spacing-2 — 8px */,
            animation:
              "card-enter var(--duration-slow) var(--ease-out) 0ms both",
          }}
        >
          404
        </p>

        {/* ── Accessible page heading ── */}
        <h1
          className="font-semibold"
          style={{
            fontSize: "1.25rem" /* text-xl — 20px */,
            lineHeight: "1.75rem",
            color: "var(--color-text-primary)",
            marginBottom: "0.75rem" /* spacing-3 — 12px */,
            animation:
              "card-enter var(--duration-slow) var(--ease-out) 80ms both",
          }}
        >
          Página não encontrada
        </h1>

        {/* ── Description ── */}
        <p
          style={{
            fontSize: "0.875rem" /* text-base — 14px */,
            lineHeight: "1.5rem",
            color: "var(--color-text-secondary)",
            maxWidth: "320px",
            textAlign: "center",
            marginBottom: "1.5rem" /* spacing-6 — 24px */,
            animation:
              "card-enter var(--duration-slow) var(--ease-out) 160ms both",
          }}
        >
          A página que você procura não existe ou foi movida.
        </p>

        {/* ── Primary CTA ── */}
        <Link
          href="/"
          className="btn-primary"
          style={{
            animation:
              "card-enter var(--duration-slow) var(--ease-out) 240ms both",
          }}
        >
          Voltar ao Hub
        </Link>
      </div>
    </div>
  );
}
