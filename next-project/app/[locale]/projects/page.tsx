import { getTranslations } from "next-intl/server"
import { PageHeader } from "@/components/page-header"
import { CreateProjectDialog } from "@/components/projects/create-project-dialog"
import { ProjectsTable } from "@/components/projects-table"
import { getProjectSummaries } from "@/lib/projects-api"
import { mapProjectSummaryToProjectsTableRow } from "@/lib/projects-mappers"

export default async function ProjectsPage() {
  const [t, projectSummaries] = await Promise.all([
    getTranslations("projects"),
    getProjectSummaries(),
  ])
  const projects = projectSummaries.map(mapProjectSummaryToProjectsTableRow)

  return (
    <>
      <PageHeader crumbs={[{ label: t("crumb") }]} />

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between px-4 pt-4 pb-3">
          <h1 className="text-base font-semibold tracking-tight text-foreground">{t("title")}</h1>
          <CreateProjectDialog />
        </div>

        <div className="flex-1 overflow-y-auto">
          <ProjectsTable projects={projects} />
        </div>
      </div>
    </>
  )
}
