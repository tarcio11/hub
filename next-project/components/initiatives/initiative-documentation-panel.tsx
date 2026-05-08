import { ExternalLink, FileText } from "lucide-react"
import { useTranslations } from "next-intl"
import { DocViewer } from "@/components/doc-viewer"
import { IntegrationIcon, integrationLabel } from "@/components/status-icons"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import type { DocumentRef, Integration } from "@/lib/data"

export function InitiativeDocumentationPanel({
  initiativeName,
  markdownContent,
  references,
}: {
  initiativeName: string
  markdownContent: string | null
  references: DocumentRef[]
}) {
  const t = useTranslations("initiativeDocumentation")
  const tS = useTranslations("statusIcons")

  if (markdownContent) {
    return (
      <div className="space-y-6 pb-24">
        <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-2 px-8 pt-8">
          <h1 className="text-base font-semibold tracking-tight text-foreground">
            {t("title")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("subtitle", { initiative: initiativeName })}
          </p>
        </div>
        <DocViewer markdownContent={markdownContent} />
      </div>
    )
  }

  if (references.length === 0) {
    return (
      <div className="mx-auto w-full max-w-3xl px-6 pt-16">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileText className="size-5" />
            </EmptyMedia>
            <EmptyTitle>{t("emptyTitle")}</EmptyTitle>
            <EmptyDescription>{t("emptyDescription")}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    )
  }

  const groups = references.reduce<Record<Integration, DocumentRef[]>>(
    (acc, reference) => {
      acc[reference.source] = acc[reference.source] || []
      acc[reference.source].push(reference)
      return acc
    },
    {} as Record<Integration, DocumentRef[]>,
  )

  return (
    <div className="mx-auto w-full max-w-4xl px-6 pt-8 pb-24 space-y-6">
      <div>
        <h1 className="text-base font-semibold tracking-tight text-foreground">
          {t("title")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t("subtitle", { initiative: initiativeName })}
        </p>
      </div>

      {(Object.keys(groups) as Integration[]).map((source) => (
        <section key={source} aria-labelledby={`initiative-docs-${source}`} className="space-y-2">
          <h2
            id={`initiative-docs-${source}`}
            className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground"
          >
            <IntegrationIcon source={source} />
            <span>{integrationLabel(source, tS)}</span>
            <span className="text-muted-foreground/60">· {groups[source].length}</span>
          </h2>

          <ul
            role="list"
            className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card"
          >
            {groups[source].map((reference) => (
              <li key={reference.id}>
                <a
                  href={reference.url}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-accent/40"
                >
                  <IntegrationIcon source={reference.source} className="size-4" />
                  <span className="min-w-0 flex-1 truncate text-foreground">
                    {reference.title}
                  </span>
                  {reference.author ? (
                    <span className="hidden truncate text-xs text-muted-foreground sm:inline">
                      {t("authorBy", { author: reference.author })}
                    </span>
                  ) : null}
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {reference.updatedAt}
                  </span>
                  <ExternalLink className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
