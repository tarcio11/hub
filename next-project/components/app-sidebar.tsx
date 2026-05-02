"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Inbox,
  CircleDot,
  Box,
  Layers,
  MoreHorizontal,
  ChevronDown,
  Search,
  PencilLine,
  HardDrive,
  Github,
  KanbanSquare,
  HelpCircle,
  Rocket,
  FolderKanban,
  UserPlus,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface AppSidebarProps {
  onOpenCommandMenu: () => void
}

export function AppSidebar({ onOpenCommandMenu }: AppSidebarProps) {
  const pathname = usePathname()

  const isActive = (href: string) => {
    if (href === "/projects") return pathname === "/projects" || pathname.startsWith("/projects/")
    if (href === "/initiatives") return pathname === "/initiatives" || pathname.startsWith("/initiatives/")
    return pathname === href
  }

  return (
    <aside
      aria-label="Primary"
      className="flex h-svh w-[240px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground"
    >
      {/* Workspace switcher + actions */}
      <div className="flex items-center gap-1 px-3 pt-3 pb-2">
        <button
          type="button"
          className="flex flex-1 items-center gap-2 rounded-md px-1.5 py-1 text-sm font-medium hover:bg-sidebar-accent"
        >
          <span className="flex size-5 items-center justify-center rounded bg-gradient-to-br from-teal-400 to-cyan-600 text-[10px] font-semibold text-black">
            HB
          </span>
          <span>hub</span>
          <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />
        </button>
        <button
          type="button"
          onClick={onOpenCommandMenu}
          aria-label="Search (⌘K)"
          className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
        >
          <Search className="size-4" aria-hidden />
        </button>
        <button
          type="button"
          aria-label="New"
          className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
        >
          <PencilLine className="size-4" aria-hidden />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 pb-4">
        {/* Top-level items */}
        <ul className="mt-1 space-y-px">
          <SidebarItem
            href="/inbox"
            icon={<Inbox className="size-4" />}
            label="Inbox"
            badge="2"
            active={isActive("/inbox")}
          />
          <SidebarItem
            href="/my-docs"
            icon={<CircleDot className="size-4" />}
            label="My docs"
            active={isActive("/my-docs")}
          />
        </ul>

        {/* Workspace */}
        <SidebarSection label="Workspace">
          <SidebarItem
            href="/projects"
            icon={<Box className="size-4" />}
            label="Projects"
            active={isActive("/projects")}
          />
          <SidebarItem
            href="/initiatives"
            icon={<Rocket className="size-4" />}
            label="Initiatives"
            active={isActive("/initiatives")}
          />
          <SidebarItem
            href="/views"
            icon={<Layers className="size-4" />}
            label="Views"
            active={isActive("/views")}
          />
          <SidebarItem
            href="/more"
            icon={<MoreHorizontal className="size-4" />}
            label="More"
            active={isActive("/more")}
          />
        </SidebarSection>

        {/* Integrations */}
        <SidebarSection label="Integrations">
          <SidebarItem
            href="/integrations/google-drive"
            icon={<HardDrive className="size-4 text-chart-3" />}
            label="Google Drive"
            active={isActive("/integrations/google-drive")}
          />
          <SidebarItem
            href="/integrations/github"
            icon={<Github className="size-4" />}
            label="GitHub"
            active={isActive("/integrations/github")}
          />
          <SidebarItem
            href="/integrations/kanbanize"
            icon={<KanbanSquare className="size-4 text-chart-1" />}
            label="Kanbanize"
            active={isActive("/integrations/kanbanize")}
          />
        </SidebarSection>

        {/* Teams */}
        <SidebarSection label="Your teams">
          <li>
            <button
              type="button"
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium hover:bg-sidebar-accent"
            >
              <span className="flex size-5 items-center justify-center rounded bg-gradient-to-br from-violet-500 to-fuchsia-600 text-[10px] font-semibold text-white">
                T
              </span>
              <span>Tarcio</span>
              <ChevronDown className="ml-auto size-3.5 text-muted-foreground" aria-hidden />
            </button>
          </li>
          <SidebarItem
            href="/teams/tarcio/projects"
            icon={<FolderKanban className="size-4" />}
            label="Projects"
            indent
            active={isActive("/teams/tarcio/projects")}
          />
          <SidebarItem
            href="/teams/tarcio/views"
            icon={<Layers className="size-4" />}
            label="Views"
            indent
            active={isActive("/teams/tarcio/views")}
          />
        </SidebarSection>

        <SidebarSection label="Try">
          <SidebarItem
            href="/invite"
            icon={<UserPlus className="size-4" />}
            label="Invite people"
            active={isActive("/invite")}
          />
          <SidebarItem
            href="/connect-github"
            icon={<Github className="size-4" />}
            label="Connect GitHub"
            active={isActive("/connect-github")}
          />
        </SidebarSection>
      </nav>

      <div className="border-t border-sidebar-border px-3 py-2">
        <button
          type="button"
          aria-label="Help"
          className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
        >
          <HelpCircle className="size-4" aria-hidden />
        </button>
      </div>
    </aside>
  )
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
      <button
        type="button"
        className="flex w-full items-center gap-1 px-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground"
      >
        <span>{label}</span>
        <ChevronDown className="size-3" aria-hidden />
      </button>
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
