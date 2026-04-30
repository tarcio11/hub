import Link from "next/link";
import { FileText, ExternalLink, Hash } from "lucide-react";
import type { SearchResult } from "@/lib/types";

interface HighlightProps {
  text: string;
  query: string;
}

function Highlight({ text, query }: HighlightProps) {
  if (!query.trim()) return <>{text}</>;

  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escapedQuery})`, "gi"));

  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark
            key={i}
            style={{
              backgroundColor: "var(--color-brand-100)",
              color: "var(--color-brand-700)",
              borderRadius: "2px",
              padding: "0 2px",
            }}
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

interface SearchResultItemProps {
  result: SearchResult;
  query: string;
  style?: React.CSSProperties;
}

export function SearchResultItem({
  result,
  query,
  style,
}: SearchResultItemProps) {
  const href = buildHref(result);
  const isExternal = result.subItemType === "external_link";
  const Icon = getIcon(result);

  return (
    <Link
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      aria-label={
        isExternal
          ? `${result.title} — ${result.sectionName} (abre em nova aba)`
          : `${result.title} — ${result.sectionName}`
      }
      className="group flex items-start gap-3 px-4 py-3 transition-colors last:border-b-0"
      style={{
        borderBottom: "1px solid var(--color-border-muted)",
        transitionDuration: "var(--duration-instant)",
        ...style,
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.backgroundColor =
          "var(--color-bg-subtle)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
      }}
    >
      {/* Type icon */}
      <Icon
        size={16}
        aria-hidden="true"
        className="mt-0.5 shrink-0"
        style={{ color: "var(--color-text-secondary)" }}
      />

      {/* Content */}
      <div className="min-w-0 flex-1">
        {/* Title */}
        <p
          className="truncate text-sm font-medium"
          style={{ color: "var(--color-text-primary)" }}
        >
          <Highlight text={result.title} query={query} />
        </p>

        {/* Snippet */}
        {result.snippet && (
          <p
            className="mt-0.5 line-clamp-2 text-xs"
            style={{ color: "var(--color-text-secondary)" }}
          >
            <Highlight text={result.snippet} query={query} />
          </p>
        )}

        {/* Badges row */}
        <div className="mt-1.5 flex items-center gap-1.5">
          {/* Section badge with color dot */}
          <span
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium"
            style={{
              backgroundColor: "var(--color-bg-subtle)",
              color: "var(--color-text-secondary)",
            }}
          >
            <span
              className="inline-block size-1.5 rounded-full shrink-0"
              style={{ backgroundColor: result.sectionColor }}
              aria-hidden="true"
            />
            {result.sectionName}
          </span>

          {/* Type badge */}
          <span
            className="inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium"
            style={{
              backgroundColor: "var(--color-bg-subtle)",
              color: "var(--color-text-tertiary)",
            }}
          >
            {getTypeLabel(result)}
          </span>
        </div>
      </div>

      {/* External link indicator */}
      {isExternal && (
        <ExternalLink
          size={12}
          aria-hidden="true"
          className="mt-1 shrink-0 opacity-0 transition-opacity group-hover:opacity-60"
          style={{
            color: "var(--color-text-tertiary)",
            transitionDuration: "var(--duration-fast)",
          }}
        />
      )}
    </Link>
  );
}

function buildHref(result: SearchResult): string {
  if (result.type === "section") {
    return `/sections/${result.sectionSlug}`;
  }
  if (result.subItemType === "external_link" && result.snippet === null) {
    // URL is stored server-side; navigate to section page as fallback
    return `/sections/${result.sectionSlug}`;
  }
  return `/sections/${result.sectionSlug}#${result._id}`;
}

function getIcon(result: SearchResult) {
  if (result.type === "section") return Hash;
  if (result.subItemType === "external_link") return ExternalLink;
  return FileText;
}

function getTypeLabel(result: SearchResult): string {
  if (result.type === "section") return "Seção";
  if (result.subItemType === "external_link") return "Link externo";
  return "Documento";
}
