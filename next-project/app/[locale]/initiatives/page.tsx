import { getTranslations } from "next-intl/server"
import { InitiativesTable } from "@/components/initiatives/initiatives-table"
import { PageHeader } from "@/components/page-header"
import { getInitiativeSummaries } from "@/lib/initiatives-api"
import { mapInitiativeSummaryToViewModel } from "@/lib/initiatives-mappers"

export default async function InitiativesPage() {
  const [t, summaries] = await Promise.all([
    getTranslations("initiatives"),
    getInitiativeSummaries(),
  ])
  const initiatives = summaries.map(mapInitiativeSummaryToViewModel)

  return (
    <>
      <PageHeader crumbs={[{ label: t("crumb") }]} />

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between px-4 pt-4 pb-3">
          <h1 className="text-base font-semibold tracking-tight text-foreground">
            {t("title")}
          </h1>
        </div>

        <div className="flex-1 overflow-y-auto">
          <InitiativesTable initiatives={initiatives} />
        </div>
      </div>
    </>
  )
}
