"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

export interface TabDef {
  label: string
  href: string
  /** Treat this tab as active when pathname starts with `match`. */
  match?: string
}

interface ProjectTabsProps {
  tabs: TabDef[]
  rightSlot?: React.ReactNode
}

export function ProjectTabs({ tabs, rightSlot }: ProjectTabsProps) {
  const pathname = usePathname()

  return (
    <div className="flex items-center justify-between gap-2 border-b border-border bg-background px-4">
      <nav aria-label="Project sections" className="flex items-center gap-0.5 py-2">
        {tabs.map((tab) => {
          const active = tab.match ? pathname === tab.match || pathname.startsWith(`${tab.match}/`) : pathname === tab.href
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "rounded-md px-2.5 py-1 text-sm transition-colors",
                active
                  ? "bg-accent text-foreground"
                  : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
              )}
            >
              {tab.label}
            </Link>
          )
        })}
      </nav>
      {rightSlot ? <div className="flex items-center gap-1 text-muted-foreground">{rightSlot}</div> : null}
    </div>
  )
}
