"use client"

import { ChevronDown } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link, usePathname } from "@/i18n/routing"
import { cn } from "@/lib/utils"

export interface NavItem {
  label: string
  href: string
  icon?: React.ReactNode
  children?: NavItem[]
}

interface DocSidebarProps {
  navItems?: NavItem[]
}

export function DocSidebar({ navItems }: DocSidebarProps) {
  const pathname = usePathname()
  const t = useTranslations("docViewer")

  if (!navItems || navItems.length === 0) return null

  return (
    <aside
      aria-label={t("navLabel")}
      className="w-[220px] shrink-0 overflow-y-auto border-r border-sidebar-border bg-sidebar py-6"
    >
      <nav className="px-3">
        <NavList items={navItems} pathname={pathname} />
      </nav>
    </aside>
  )
}

function NavList({ items, pathname }: { items: NavItem[]; pathname: string }) {
  return (
    <ul className="space-y-px">
      {items.map((item) => (
        <NavItemRow key={item.href} item={item} pathname={pathname} />
      ))}
    </ul>
  )
}

function NavItemRow({ item, pathname }: { item: NavItem; pathname: string }) {
  const isActive =
    pathname === item.href || pathname.startsWith(`${item.href}/`)
  const hasChildren = item.children && item.children.length > 0

  if (hasChildren) {
    return (
      <li>
        <button
          type="button"
          className="mt-4 mb-1 flex w-full items-center gap-1 px-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground"
        >
          <span>{item.label}</span>
          <ChevronDown className="size-3" aria-hidden />
        </button>
        <NavList items={item.children!} pathname={pathname} />
      </li>
    )
  }

  return (
    <li>
      <Link
        href={item.href}
        className={cn(
          "group flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors",
          isActive
            ? "bg-sidebar-accent text-foreground"
            : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
        )}
      >
        {item.icon && (
          <span
            className={cn(
              "shrink-0",
              isActive
                ? "text-foreground"
                : "text-muted-foreground group-hover:text-foreground",
            )}
          >
            {item.icon}
          </span>
        )}
        <span className="truncate">{item.label}</span>
      </Link>
    </li>
  )
}
