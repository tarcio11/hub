import { getTranslations } from "next-intl/server"

export default async function ProjectDetailLoading() {
  const t = await getTranslations("projectAsync")

  return (
    <div className="mx-auto w-full max-w-4xl px-6 pt-8 pb-24">
      <div className="space-y-1">
        <h1 className="text-base font-semibold tracking-tight text-foreground">
          {t("detailLoadingTitle")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t("detailLoadingDescription")}
        </p>
      </div>

      <div className="mt-6 space-y-4">
        <div className="h-24 animate-pulse rounded-xl border border-border bg-card/60" />
        <div className="h-40 animate-pulse rounded-xl border border-border bg-card/60" />
        <div className="h-48 animate-pulse rounded-xl border border-border bg-card/60" />
      </div>
    </div>
  )
}

