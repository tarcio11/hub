import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { Github, Star, GitPullRequest, GitBranch, ExternalLink } from "lucide-react"
import { CreateProjectRepositoryDialog } from "@/components/projects/create-project-repository-dialog"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty"
import { getProjectDetail } from "@/lib/projects-api"
import { mapProjectDetailToViewModel } from "@/lib/projects-mappers"

export default async function ProjectRepositoriesPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [detail, t] = await Promise.all([
    getProjectDetail(slug),
    getTranslations("projectRepositories"),
  ])
  if (!detail) notFound()

  const { project } = mapProjectDetailToViewModel(detail)

  if (project.repos.length === 0) {
    return (
      <div className="mx-auto w-full max-w-3xl px-6 pt-16">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Github className="size-5" />
            </EmptyMedia>
            <EmptyTitle>{t("emptyTitle")}</EmptyTitle>
            <EmptyDescription>{t("emptyDescription")}</EmptyDescription>
          </EmptyHeader>
          <div className="mt-4">
            <CreateProjectRepositoryDialog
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
          <p className="text-sm text-muted-foreground">
            {t("subtitleSnapshot", { projectName: project.name })}
          </p>
        </div>
        <CreateProjectRepositoryDialog slug={project.slug} />
      </div>

      <ul role="list" className="grid gap-3 md:grid-cols-2">
        {project.repos.map((repo) => (
          <li key={repo.id}>
            <a
              href={repo.url}
              className="block rounded-lg border border-border bg-card p-4 transition-colors hover:bg-accent/40"
            >
              <header className="flex items-center gap-2">
                <Github className="size-4 text-muted-foreground" aria-hidden />
                <span className="truncate text-sm font-medium text-foreground">
                  {repo.org}/{repo.name}
                </span>
                <ExternalLink className="ml-auto size-3.5 text-muted-foreground" aria-hidden />
              </header>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground text-pretty">
                {repo.description}
              </p>
              <dl className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Star className="size-3.5" aria-hidden />
                  <dt className="sr-only">{t("stars")}</dt>
                  <dd className="tabular-nums">{repo.stars}</dd>
                </div>
                <div className="flex items-center gap-1">
                  <GitPullRequest className="size-3.5" aria-hidden />
                  <dt className="sr-only">{t("openPRs")}</dt>
                  <dd className="tabular-nums">{t("openPRsCount", { count: repo.openPRs })}</dd>
                </div>
                <div className="flex items-center gap-1">
                  <GitBranch className="size-3.5" aria-hidden />
                  <dt className="sr-only">{t("defaultBranch")}</dt>
                  <dd>{repo.defaultBranch}</dd>
                </div>
              </dl>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
