import Link from "next/link"
import { ChevronRight, Star, MoreHorizontal, Link2, Bell } from "lucide-react"
import { cn } from "@/lib/utils"

export interface BreadcrumbCrumb {
  label: string
  href?: string
  icon?: React.ReactNode
}

interface PageHeaderProps {
  crumbs: BreadcrumbCrumb[]
  actions?: React.ReactNode
  showFavorite?: boolean
}

/**
 * Top bar used by every screen.
 * Mirrors Linear's header: small breadcrumb + tiny action icons on the right.
 */
export function PageHeader({ crumbs, actions, showFavorite }: PageHeaderProps) {
  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border bg-background px-4">
      <Breadcrumbs crumbs={crumbs} showFavorite={showFavorite} />
      <div className="flex items-center gap-1 text-muted-foreground">
        {actions}
        <HeaderIconButton aria-label="Copy link">
          <Link2 className="size-4" />
        </HeaderIconButton>
        <HeaderIconButton aria-label="Notifications">
          <Bell className="size-4" />
        </HeaderIconButton>
      </div>
    </header>
  )
}

function Breadcrumbs({
  crumbs,
  showFavorite,
}: {
  crumbs: BreadcrumbCrumb[]
  showFavorite?: boolean
}) {
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-sm">
      <ol className="flex min-w-0 items-center gap-1">
        {crumbs.map((crumb, i) => {
          const isLast = i === crumbs.length - 1
          return (
            <li key={i} className="flex min-w-0 items-center gap-1">
              {crumb.href && !isLast ? (
                <Link
                  href={crumb.href}
                  className={cn(
                    "flex items-center gap-1.5 rounded px-1.5 py-1 text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  {crumb.icon}
                  <span className="truncate">{crumb.label}</span>
                </Link>
              ) : (
                <span
                  className={cn(
                    "flex items-center gap-1.5 px-1.5 py-1",
                    isLast ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {crumb.icon}
                  <span className="truncate font-medium">{crumb.label}</span>
                </span>
              )}
              {!isLast && (
                <ChevronRight className="size-3.5 shrink-0 text-muted-foreground/60" aria-hidden />
              )}
            </li>
          )
        })}
      </ol>
      {showFavorite && (
        <>
          <HeaderIconButton aria-label="Favorite" className="ml-1">
            <Star className="size-4" />
          </HeaderIconButton>
          <HeaderIconButton aria-label="More options">
            <MoreHorizontal className="size-4" />
          </HeaderIconButton>
        </>
      )}
    </nav>
  )
}

export function HeaderIconButton({
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        "grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground",
        className,
      )}
      {...props}
    />
  )
}
