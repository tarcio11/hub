"use client"

import { type ComponentType } from "react"
import { Link, usePathname } from "@/i18n/routing"
import { useTranslations } from "next-intl"
import { Box, Search, Rocket } from "lucide-react"
import { uiAffordances, type SupportedNavigationItemId } from "@/lib/feature-flags"
import { cn } from "@/lib/utils"

interface AppSidebarProps {
  onOpenCommandMenu: () => void
}

export function AppSidebar({ onOpenCommandMenu }: AppSidebarProps) {
  const pathname = usePathname()
  const t = useTranslations("sidebar")
  const { workspaceNavigation } = uiAffordances.sidebar

  const isActive = (href: string) => {
    if (href === "/projects") return pathname === "/projects" || pathname.startsWith("/projects/")
    if (href === "/initiatives") return pathname === "/initiatives" || pathname.startsWith("/initiatives/")
    return pathname === href
  }

  return (
    <aside
      aria-label={t("primary")}
      className="flex h-svh w-[240px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground"
    >
      {/* Workspace switcher + actions */}
      <div className="flex items-center gap-1 px-3 pt-3 pb-2">
        <div className="flex flex-1 items-center gap-2 rounded-md px-1.5 py-1 text-sm font-medium">
          <span className="flex size-5 items-center justify-center rounded bg-gradient-to-br from-teal-400 to-cyan-600 text-[10px] font-semibold text-black">
            HB
          </span>
          <span>hub</span>
        </div>
        <button
          type="button"
          onClick={onOpenCommandMenu}
          aria-label={t("searchLabel")}
          className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
        >
          <Search className="size-4" aria-hidden />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 pb-4">
        <SidebarSection label={t("workspace")}>
          {workspaceNavigation.map(({ id, href }) => {
            const Icon = navigationIcons[id]

            return (
              <SidebarItem
                key={id}
                href={href}
                icon={<Icon className="size-4" />}
                label={t(id)}
                active={isActive(href)}
              />
            )
          })}
        </SidebarSection>
      </nav>
    </aside>
  )
}

const navigationIcons: Record<SupportedNavigationItemId, ComponentType<{ className?: string }>> = {
  projects: Box,
  initiatives: Rocket,
}

/* ------------------------------------------------------------------ */

function SidebarSection({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="mt-5">
      <div className="px-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <ul className="mt-1 space-y-px">{children}</ul>
    </div>
  )
}

interface SidebarItemProps {
  href: string
  icon: React.ReactNode
  label: string
  badge?: string
  indent?: boolean
  active?: boolean
}

function SidebarItem({ href, icon, label, badge, indent, active }: SidebarItemProps) {
  return (
    <li>
      <Link
        href={href}
        className={cn(
          "group flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors",
          "hover:bg-sidebar-accent hover:text-foreground",
          active && "bg-sidebar-accent text-foreground",
          indent && "pl-7",
        )}
      >
        <span
          className={cn(
            "shrink-0",
            active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
          )}
        >
          {icon}
        </span>
        <span className="truncate">{label}</span>
        {badge ? (
          <span className="ml-auto rounded bg-sidebar-accent px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            {badge}
          </span>
        ) : null}
      </Link>
    </li>
  )
}
