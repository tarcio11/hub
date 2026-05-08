"use client"

import { useTranslations } from "next-intl"

export default function ProjectDetailError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const t = useTranslations("projectAsync")

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-start justify-center gap-3 px-6 py-16">
      <h1 className="text-lg font-semibold tracking-tight text-foreground">
        {t("detailErrorTitle")}
      </h1>
      <p className="max-w-xl text-sm text-muted-foreground">
        {t("detailErrorDescription")}
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90"
      >
        {t("retry")}
      </button>
    </div>
  )
}

