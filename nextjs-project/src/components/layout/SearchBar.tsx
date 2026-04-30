"use client";

import { Search } from "lucide-react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState, useRef, useCallback, useEffect, Suspense } from "react";

function SearchBarInner() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);

  // Seed value from URL when on the search page
  const urlQuery = pathname === "/search" ? (searchParams.get("q") ?? "") : "";
  const [value, setValue] = useState(urlQuery);
  const [isFocused, setIsFocused] = useState(false);

  // Keep sidebar input in sync when user navigates or types on the search page
  useEffect(() => {
    if (pathname === "/search") {
      setValue(searchParams.get("q") ?? "");
    }
  }, [pathname, searchParams]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const q = value.trim();
      if (q) {
        router.push(`/search?q=${encodeURIComponent(q)}`);
      }
    },
    [value, router],
  );

  /* ⌘K / Ctrl+K global shortcut */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-3 mb-2"
      role="search"
      aria-label="Busca global"
    >
      <label htmlFor="sidebar-search" className="sr-only">
        Buscar no Knowledge Hub
      </label>
      <div className="relative flex items-center">
        <Search
          size={14}
          className="pointer-events-none absolute left-3"
          style={{ color: "var(--color-sidebar-text-muted)" }}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id="sidebar-search"
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Buscar..."
          autoComplete="off"
          className="h-8 w-full rounded-md py-1 pl-8 pr-10 text-xs transition-all outline-none"
          style={{
            backgroundColor: isFocused
              ? "rgba(255,255,255,0.10)"
              : "rgba(255,255,255,0.06)",
            border: `1px solid ${isFocused ? "rgba(255,255,255,0.20)" : "var(--color-sidebar-border)"}`,
            color: "var(--color-sidebar-text-primary)",
            transitionDuration: "var(--duration-fast)",
          }}
        />
        {!value && !isFocused && (
          <kbd
            className="pointer-events-none absolute right-2.5 rounded px-1 py-0.5 text-xs"
            style={{
              backgroundColor: "rgba(255,255,255,0.08)",
              color: "var(--color-sidebar-text-muted)",
              fontSize: "10px",
            }}
            aria-label="Atalho: Command K"
          >
            ⌘K
          </kbd>
        )}
      </div>
    </form>
  );
}

export function SearchBar() {
  return (
    <Suspense fallback={null}>
      <SearchBarInner />
    </Suspense>
  );
}
