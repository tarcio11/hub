import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { Network } from "lucide-react"
import { CreateProjectArchitectureNoteDialog } from "@/components/projects/create-project-architecture-note-dialog"
import { IntegrationIcon, integrationLabel } from "@/components/status-icons"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty"
import { getProjectDetail } from "@/lib/projects-api"
import { mapProjectDetailToViewModel } from "@/lib/projects-mappers"

export default async function ProjectArchitecturePage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [detail, t, tS] = await Promise.all([
    getProjectDetail(slug),
    getTranslations("projectArchitecture"),
    getTranslations("statusIcons"),
  ])
  if (!detail) notFound()

  const { project } = mapProjectDetailToViewModel(detail)

  if (project.architecture.length === 0) {
    return (
      <div className="mx-auto w-full max-w-3xl px-6 pt-16">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Network className="size-5" />
            </EmptyMedia>
            <EmptyTitle>{t("emptyTitle")}</EmptyTitle>
            <EmptyDescription>{t("emptyDescription")}</EmptyDescription>
          </EmptyHeader>
          <div className="mt-2">
            <CreateProjectArchitectureNoteDialog
              slug={project.slug}
              triggerClassName="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
            />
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
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <CreateProjectArchitectureNoteDialog slug={project.slug} />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {project.architecture.map((note) => (
          <article
            key={note.id}
            className="group rounded-lg border border-border bg-card p-4 transition-colors hover:bg-accent/40"
          >
            <header className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              <IntegrationIcon source={note.source} className="size-3.5" />
              <span>{integrationLabel(note.source, tS)}</span>
              <span className="ml-auto text-muted-foreground/70">{note.updatedAt}</span>
            </header>
            <h2 className="mt-3 text-sm font-medium text-foreground">{note.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground text-pretty">
              {note.summary}
            </p>
          </article>
        ))}
      </div>
    </div>
  )
}
