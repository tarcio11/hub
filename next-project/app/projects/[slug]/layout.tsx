import { notFound } from "next/navigation"
import { Box, PanelRight, SlidersHorizontal, Filter } from "lucide-react"
import { PageHeader, HeaderIconButton } from "@/components/page-header"
import { ProjectTabs } from "@/components/project-tabs"
import { getProjectBySlug } from "@/lib/data"

interface ProjectLayoutProps {
  children: React.ReactNode
  params: Promise<{ slug: string }>
}

export default async function ProjectLayout({ children, params }: ProjectLayoutProps) {
  const { slug } = await params
  const project = getProjectBySlug(slug)
  if (!project) notFound()

  const base = `/projects/${slug}`
  const tabs = [
    { label: "Overview", href: `${base}` },
    { label: "Activity", href: `${base}/activity` },
    { label: "Documentation", href: `${base}/documentation` },
    { label: "Architecture", href: `${base}/architecture` },
    { label: "Repositories", href: `${base}/repositories` },
  ]

  return (
    <>
      <PageHeader
        showFavorite
        crumbs={[
          {
            label: "Tarcio",
            href: "/projects",
            icon: (
              <span
                aria-hidden
                className="grid size-4 place-items-center rounded bg-gradient-to-br from-violet-500 to-fuchsia-600 text-[9px] font-semibold text-white"
              >
                T
              </span>
            ),
          },
          {
            label: project.name,
            icon: <Box className="size-4 text-muted-foreground" aria-hidden />,
          },
        ]}
      />

      <ProjectTabs
        tabs={tabs}
        rightSlot={
          <>
            <HeaderIconButton aria-label="Filter">
              <Filter className="size-4" />
            </HeaderIconButton>
            <HeaderIconButton aria-label="Display options">
              <SlidersHorizontal className="size-4" />
            </HeaderIconButton>
            <HeaderIconButton aria-label="Toggle right sidebar">
              <PanelRight className="size-4" />
            </HeaderIconButton>
          </>
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </>
  )
}
