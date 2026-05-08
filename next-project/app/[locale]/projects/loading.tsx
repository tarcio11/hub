import { getTranslations } from "next-intl/server"

export default async function ProjectsLoading() {
  const t = await getTranslations("projectAsync")

  return (
    <div className="flex min-h-0 flex-1 flex-col px-4 pt-4 pb-6">
      <div className="space-y-1">
        <h1 className="text-base font-semibold tracking-tight text-foreground">
          {t("listLoadingTitle")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t("listLoadingDescription")}
        </p>
      </div>

      <div className="mt-6 space-y-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-12 animate-pulse rounded-lg border border-border bg-card/60"
          />
        ))}
      </div>
    </div>
  )
}

