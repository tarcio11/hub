import { Link } from "@/i18n/routing"
import { useTranslations } from "next-intl"
import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

export interface BreadcrumbCrumb {
  label: string
  href?: string
  icon?: React.ReactNode
}

interface PageHeaderProps {
  crumbs: BreadcrumbCrumb[]
  actions?: React.ReactNode
  utilityActions?: React.ReactNode
  breadcrumbActions?: React.ReactNode
}

/**
 * Top bar used by every screen.
 * Mirrors Linear's header: small breadcrumb + tiny action icons on the right.
 */
export function PageHeader({
  crumbs,
  actions,
  utilityActions,
  breadcrumbActions,
}: PageHeaderProps) {
  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border bg-background px-4">
      <Breadcrumbs crumbs={crumbs} breadcrumbActions={breadcrumbActions} />
      {actions || utilityActions ? (
        <div className="flex items-center gap-1 text-muted-foreground">
          {actions}
          {utilityActions}
        </div>
      ) : null}
    </header>
  )
}

function Breadcrumbs({
  crumbs,
  breadcrumbActions,
}: {
  crumbs: BreadcrumbCrumb[]
  breadcrumbActions?: React.ReactNode
}) {
  const t = useTranslations("pageHeader")

  return (
    <nav aria-label={t("breadcrumb")} className="flex min-w-0 items-center gap-1 text-sm">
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
      {breadcrumbActions}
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
