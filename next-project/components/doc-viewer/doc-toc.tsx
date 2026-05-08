"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { cn } from "@/lib/utils"

export interface Heading {
  level: 2 | 3
  text: string
  id: string
}

interface DocTOCProps {
  headings: Heading[]
}

export function DocTOC({ headings }: DocTOCProps) {
  const [activeId, setActiveId] = useState<string>("")
  const t = useTranslations("docViewer")

  useEffect(() => {
    if (headings.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id)
          }
        }
      },
      { rootMargin: "-20% 0px -70% 0px" },
    )

    const elements = headings
      .map(({ id }) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[]

    elements.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [headings])

  if (headings.length === 0) return null

  return (
    <nav
      aria-label={t("tocLabel")}
      className="sticky top-10 w-[200px] shrink-0 self-start"
    >
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {t("tocTitle")}
      </p>
      <ul className="space-y-1 border-l border-border">
        {headings.map(({ level, text, id }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className={cn(
                "block truncate py-0.5 text-sm transition-colors",
                level === 3 ? "pl-6" : "pl-3",
                activeId === id
                  ? "-ml-px border-l-2 border-primary text-foreground"
                  : "text-muted-foreground hover:text-foreground",
                level === 3 && activeId === id && "pl-[calc(1.5rem-1px)]",
                level === 2 && activeId === id && "pl-[calc(0.75rem-1px)]",
              )}
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
