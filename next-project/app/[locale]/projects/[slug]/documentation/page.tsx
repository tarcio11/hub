import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { ExternalLink, FileText } from "lucide-react"
import { DocViewer } from "@/components/doc-viewer"
import { IntegrationIcon, integrationLabel } from "@/components/status-icons"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { ProjectDocumentationActions } from "@/components/projects/project-documentation-actions"
import type { Integration } from "@/lib/data"
import { getProjectDetail } from "@/lib/projects-api"
import { mapProjectDetailToViewModel } from "@/lib/projects-mappers"

export default async function ProjectDocumentationPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [detail, t, tS] = await Promise.all([
    getProjectDetail(slug),
    getTranslations("projectDocumentation"),
    getTranslations("statusIcons"),
  ])
  if (!detail) notFound()

  const { markdownContent, project } = mapProjectDetailToViewModel(detail)
  if (markdownContent) {
    return (
      <div className="space-y-6 pb-24">
        <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-4 px-8 pt-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-base font-semibold tracking-tight text-foreground">
                {t("title")}
              </h1>
              <p className="text-sm text-muted-foreground">
                {t("subtitle")} {project.name}.
              </p>
            </div>
            <ProjectDocumentationActions slug={project.slug} />
          </div>
        </div>
        <DocViewer markdownContent={markdownContent} />
      </div>
    )
  }

  // Group documents by source
  const groups = project.documents.reduce<Record<Integration, typeof project.documents>>(
    (acc, doc) => {
      acc[doc.source] = acc[doc.source] || []
      acc[doc.source].push(doc)
      return acc
    },
    {} as Record<Integration, typeof project.documents>,
  )

  if (project.documents.length === 0) {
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
          <div className="mt-4">
            <ProjectDocumentationActions slug={project.slug} />
          </div>
        </Empty>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-6 pt-8 pb-24 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-semibold tracking-tight text-foreground">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">
            {t("subtitle")} {project.name}.
          </p>
        </div>
        <ProjectDocumentationActions slug={project.slug} />
      </div>

      {(Object.keys(groups) as Integration[]).map((source) => (
        <section key={source} aria-labelledby={`docs-${source}`} className="space-y-2">
          <h2
            id={`docs-${source}`}
            className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground"
          >
            <IntegrationIcon source={source} />
            <span>{integrationLabel(source, tS)}</span>
            <span className="text-muted-foreground/60">· {groups[source].length}</span>
          </h2>

          <ul role="list" className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            {groups[source].map((doc) => (
              <li key={doc.id}>
                <a
                  href={doc.url}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-accent/40"
                >
                  <IntegrationIcon source={doc.source} className="size-4" />
                   <span className="min-w-0 flex-1 truncate text-foreground">{doc.title}</span>
                   {doc.author ? (
                     <span className="hidden truncate text-xs text-muted-foreground sm:inline">
                       {t("authorBy", { author: doc.author })}
                     </span>
                   ) : null}
                   <span className="shrink-0 text-xs text-muted-foreground">{doc.updatedAt}</span>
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
