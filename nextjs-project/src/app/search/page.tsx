"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { Search } from "lucide-react";
import { searchContent } from "@/lib/data";
import { SearchResultItem } from "@/components/search/SearchResultItem";
import { SearchResultsSkeletonList } from "@/components/search/SearchResultSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import type { SearchResult } from "@/lib/types";

// ─── Filter types ─────────────────────────────────────────────────────────────

type FilterValue = "all" | "document" | "external_link";

interface FilterTab {
  value: FilterValue;
  label: string;
}

const FILTERS: FilterTab[] = [
  { value: "all", label: "Tudo" },
  { value: "document", label: "Documentos" },
  { value: "external_link", label: "Links" },
];

// ─── Sanitize query ────────────────────────────────────────────────────────────

function sanitizeQuery(raw: string): string {
  return raw.replace(/[<>#/?]/g, "").trim();
}

// ─── Filter results ────────────────────────────────────────────────────────────

function filterResults(
  results: SearchResult[],
  filter: FilterValue,
): SearchResult[] {
  if (filter === "all") return results;
  return results.filter((r) => {
    if (filter === "document")
      return r.type === "section" || r.subItemType === "document";
    if (filter === "external_link") return r.subItemType === "external_link";
    return true;
  });
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function FilterTabs({
  active,
  onChange,
  results,
}: {
  active: FilterValue;
  onChange: (v: FilterValue) => void;
  results: SearchResult[];
}) {
  const counts: Record<FilterValue, number> = {
    all: results.length,
    document: results.filter(
      (r) => r.type === "section" || r.subItemType === "document",
    ).length,
    external_link: results.filter((r) => r.subItemType === "external_link")
      .length,
  };

  return (
    <div
      className="mb-4 flex items-center gap-1.5"
      role="group"
      aria-label="Filtrar resultados"
    >
      {FILTERS.map((tab) => {
        const isSelected = active === tab.value;
        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onChange(tab.value)}
            aria-pressed={isSelected}
            className="inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors"
            style={{
              backgroundColor: isSelected
                ? "var(--color-brand-100)"
                : "var(--color-bg-default)",
              border: `1px solid ${isSelected ? "var(--color-brand-200)" : "var(--color-border-default)"}`,
              color: isSelected
                ? "var(--color-text-brand)"
                : "var(--color-text-secondary)",
              transitionDuration: "var(--duration-fast)",
            }}
          >
            {tab.label}
            <span
              className="rounded-full px-1 py-0.5 text-xs font-semibold tabular-nums"
              style={{
                backgroundColor: isSelected
                  ? "var(--color-brand-200)"
                  : "var(--color-bg-subtle)",
                color: isSelected
                  ? "var(--color-brand-700)"
                  : "var(--color-text-tertiary)",
                fontSize: "10px",
              }}
            >
              {counts[tab.value]}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function ResultsList({
  results,
  query,
}: {
  results: SearchResult[];
  query: string;
}) {
  return (
    <div
      className="overflow-hidden rounded-lg border"
      style={{ borderColor: "var(--color-border-default)" }}
      role="list"
      aria-label={`${results.length} resultado(s) encontrado(s)`}
    >
      {results.map((result, index) => (
        <div
          key={result._id}
          role="listitem"
          style={{
            animation: `search-item-enter var(--duration-fast) var(--ease-out) both`,
            animationDelay: `${index * 30}ms`,
          }}
        >
          <SearchResultItem result={result} query={query} />
        </div>
      ))}
    </div>
  );
}

// ─── Main inner component (reads searchParams) ─────────────────────────────────

function SearchPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const rawQuery = searchParams.get("q") ?? "";
  const initialQuery = sanitizeQuery(rawQuery);

  // Local input state — synced to URL with debounce
  const [inputValue, setInputValue] = useState(initialQuery);
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync input when URL changes externally (e.g. sidebar search submits)
  useEffect(() => {
    setInputValue(sanitizeQuery(rawQuery));
  }, [rawQuery]);

  // Keep filter reset when query changes
  useEffect(() => {
    setActiveFilter("all");
  }, [initialQuery]);

  // The actual query used for fetching (debounced URL-driven value)
  const searchQuery = initialQuery;

  const {
    data: results,
    isFetching,
    isError,
    refetch,
  } = useQuery<SearchResult[]>({
    queryKey: ["search", searchQuery],
    queryFn: () => searchContent(searchQuery),
    enabled: searchQuery.length >= 2,
    staleTime: 30 * 1000,
  });

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const sanitized = sanitizeQuery(e.target.value);
      setInputValue(e.target.value); // show raw (unsanitized) in input for UX

      if (debounceRef.current) clearTimeout(debounceRef.current);

      if (!sanitized) {
        router.push("/search", { scroll: false });
        return;
      }

      debounceRef.current = setTimeout(() => {
        if (sanitized.length >= 2) {
          router.push(`/search?q=${encodeURIComponent(sanitized)}`, {
            scroll: false,
          });
        }
      }, 300);
    },
    [router],
  );

  const handleClear = useCallback(() => {
    setInputValue("");
    router.push("/search", { scroll: false });
    inputRef.current?.focus();
  }, [router]);

  // Derived display state
  const hasQuery = searchQuery.length >= 2;
  const allResults = results ?? [];
  const filteredResults = filterResults(allResults, activeFilter);
  const totalCount = allResults.length;

  const showLoading = isFetching && hasQuery;
  const showError = isError && !isFetching;
  const showEmpty = !isFetching && !isError && hasQuery && totalCount === 0;
  const showResults =
    !isFetching && !isError && hasQuery && filteredResults.length > 0;
  const showFilteredEmpty =
    !isFetching &&
    !isError &&
    hasQuery &&
    totalCount > 0 &&
    filteredResults.length === 0;
  const showHint = !hasQuery;

  return (
    <div className="mx-auto max-w-2xl p-8">
      {/* Search input area — reinforces the sidebar's SearchBar */}
      <div className="mb-6">
        <label htmlFor="search-main" className="sr-only">
          Buscar no Team Hub
        </label>
        <div className="relative flex items-center">
          <Search
            size={18}
            className="pointer-events-none absolute left-3"
            style={{ color: "var(--color-text-tertiary)" }}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id="search-main"
            type="search"
            value={inputValue}
            onChange={handleInputChange}
            autoFocus
            autoComplete="off"
            placeholder="Buscar..."
            className="h-10 w-full rounded-lg py-2 pl-10 pr-4 text-sm transition-[border-color,box-shadow] outline-none"
            style={{
              backgroundColor: "var(--color-bg-default)",
              border: "1px solid var(--color-border-default)",
              color: "var(--color-text-primary)",
              transitionDuration: "var(--duration-fast)",
              transitionTimingFunction: "var(--ease-in-out)",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "var(--color-border-focus)";
              e.currentTarget.style.boxShadow = "var(--shadow-inner)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "var(--color-border-default)";
              e.currentTarget.style.boxShadow = "none";
            }}
            aria-label="Campo de busca principal"
            aria-describedby="search-hint"
          />
          {inputValue && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 rounded p-0.5 transition-colors"
              style={{
                color: "var(--color-text-tertiary)",
                transitionDuration: "var(--duration-fast)",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.color =
                  "var(--color-text-secondary)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.color =
                  "var(--color-text-tertiary)";
              }}
              aria-label="Limpar busca"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 3l8 8M11 3l-8 8"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          )}
        </div>
        {/* Loading indicator under input */}
        {isFetching && (
          <div
            className="mt-1 h-0.5 overflow-hidden rounded-full"
            style={{ backgroundColor: "var(--color-bg-muted)" }}
            role="status"
            aria-label="Buscando..."
          >
            <div
              className="h-full rounded-full"
              style={{
                width: "40%",
                backgroundColor: "var(--color-brand-500)",
                animation: "search-progress 1s var(--ease-in-out) infinite",
              }}
            />
          </div>
        )}
      </div>

      {/* Page heading */}
      {hasQuery && (
        <header className="mb-6">
          <h1
            className="text-xl font-semibold"
            style={{ color: "var(--color-text-primary)" }}
          >
            Resultados para:{" "}
            <span style={{ color: "var(--color-text-brand)" }}>
              &ldquo;{searchQuery}&rdquo;
            </span>
          </h1>
          {!isFetching && !isError && (
            <p
              className="mt-0.5 text-sm"
              style={{ color: "var(--color-text-secondary)" }}
              aria-live="polite"
            >
              {totalCount === 0
                ? "Nenhum resultado encontrado"
                : `${totalCount} resultado${totalCount !== 1 ? "s" : ""} encontrado${totalCount !== 1 ? "s" : ""}`}
            </p>
          )}
        </header>
      )}

      {/* Hint state — < 2 chars */}
      {showHint && (
        <p
          id="search-hint"
          className="text-sm"
          style={{ color: "var(--color-text-secondary)" }}
          aria-live="polite"
        >
          Digite ao menos 2 caracteres para buscar.
        </p>
      )}

      {/* Filter tabs — only when there are results */}
      {!isFetching && !isError && totalCount > 0 && (
        <FilterTabs
          active={activeFilter}
          onChange={setActiveFilter}
          results={allResults}
        />
      )}

      {/* Results region — live region for screen readers */}
      <div
        aria-live="polite"
        aria-atomic="false"
        aria-relevant="additions removals"
      >
        {/* Loading skeletons */}
        {showLoading && <SearchResultsSkeletonList count={4} />}

        {/* Error state */}
        {showError && (
          <ErrorState
            message="Não foi possível realizar a busca. Verifique sua conexão e tente novamente."
            onRetry={() => refetch()}
          />
        )}

        {/* Empty — no results at all */}
        {showEmpty && (
          <EmptyState
            icon={Search}
            title="Nenhum resultado encontrado"
            description="Tente palavras diferentes ou verifique a ortografia."
          />
        )}

        {/* Filtered empty — results exist but current filter hides them */}
        {showFilteredEmpty && (
          <p
            className="text-sm"
            style={{ color: "var(--color-text-secondary)" }}
          >
            Nenhum resultado para este filtro.{" "}
            <button
              type="button"
              onClick={() => setActiveFilter("all")}
              className="font-medium underline"
              style={{ color: "var(--color-text-brand)" }}
            >
              Ver todos
            </button>
          </p>
        )}

        {/* Results list */}
        {showResults && (
          <ResultsList results={filteredResults} query={searchQuery} />
        )}
      </div>
    </div>
  );
}

// ─── Page export (Suspense boundary required for useSearchParams) ──────────────

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl p-8">
          <SearchResultsSkeletonList count={4} />
        </div>
      }
    >
      <SearchPageInner />
    </Suspense>
  );
}
