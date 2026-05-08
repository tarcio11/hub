import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { Box } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { ProjectTabs } from "@/components/project-tabs"
import { getProjectDetail } from "@/lib/projects-api"

interface ProjectLayoutProps {
  children: React.ReactNode
  params: Promise<{ slug: string }>
}

export default async function ProjectLayout({ children, params }: ProjectLayoutProps) {
  const { slug } = await params
  const [project, t] = await Promise.all([
    getProjectDetail(slug),
    getTranslations("projectLayout"),
  ])
  if (!project) notFound()

  const base = `/projects/${slug}`
  const tabs = [
    { label: t("tabOverview"), href: `${base}` },
    { label: t("tabActivity"), href: `${base}/activity` },
    { label: t("tabDocumentation"), href: `${base}/documentation` },
    { label: t("tabArchitecture"), href: `${base}/architecture` },
    { label: t("tabRepositories"), href: `${base}/repositories` },
  ]

  return (
    <>
      <PageHeader
        crumbs={[
          {
            label: project.lead.name.split(" ")[0],
            href: "/projects",
            icon: (
              <span
                aria-hidden
                className="grid size-4 place-items-center rounded bg-gradient-to-br from-violet-500 to-fuchsia-600 text-[9px] font-semibold text-white"
              >
                {project.lead.initials}
              </span>
            ),
          },
          {
            label: project.name,
            icon: <Box className="size-4 text-muted-foreground" aria-hidden />,
          },
        ]}
      />

      <ProjectTabs tabs={tabs} />

      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </>
  )
}
