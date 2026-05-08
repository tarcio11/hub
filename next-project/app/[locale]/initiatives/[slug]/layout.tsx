import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { Rocket } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { ProjectTabs } from "@/components/project-tabs"
import { getInitiativeDetail } from "@/lib/initiatives-api"
import { mapInitiativeDetailToViewModel } from "@/lib/initiatives-mappers"

interface InitiativeLayoutProps {
  children: React.ReactNode
  params: Promise<{ slug: string }>
}

export default async function InitiativeLayout({
  children,
  params,
}: InitiativeLayoutProps) {
  const { slug } = await params
  const [detail, t, tInitiatives] = await Promise.all([
    getInitiativeDetail(slug),
    getTranslations("initiativeLayout"),
    getTranslations("initiatives"),
  ])

  if (!detail) notFound()

  const { initiative } = mapInitiativeDetailToViewModel(detail)
  const base = `/initiatives/${slug}`
  const tabs = [
    { label: t("tabOverview"), href: base },
    { label: t("tabWork"), href: `${base}/work` },
    { label: t("tabDocumentation"), href: `${base}/documentation` },
  ]

  return (
    <>
      <PageHeader
        crumbs={[
          {
            label: tInitiatives("crumb"),
            href: "/initiatives",
            icon: (
              <Rocket className="size-4 text-muted-foreground" aria-hidden />
            ),
          },
          {
            label: initiative.name,
            icon: <Rocket className="size-4 text-muted-foreground" aria-hidden />,
          },
        ]}
      />

      <ProjectTabs tabs={tabs} />

      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </>
  )
}
