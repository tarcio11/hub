"use client"

import { useRef, useState, useTransition, type FormEvent } from "react"
import { useTranslations } from "next-intl"
import { useRouter } from "@/i18n/routing"
import { createProjectRepositoryAction } from "@/app/[locale]/projects/actions"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  initialProjectsMutationState,
  type ProjectsMutationErrorKey,
} from "@/lib/projects-mutation-state"
import {
  showProjectsMutationError,
  showProjectsMutationSuccess,
} from "./projects-mutation-feedback"
import { ProjectsMutationError } from "./projects-mutation-error"

export function CreateProjectRepositoryDialog({
  slug,
  triggerClassName,
}: {
  slug: string
  triggerClassName?: string
}) {
  const formRef = useRef<HTMLFormElement>(null)
  const router = useRouter()
  const t = useTranslations("projectRepositories")
  const tMutations = useTranslations("projectMutations")
  const [open, setOpen] = useState(false)
  const [errorKey, setErrorKey] = useState<ProjectsMutationErrorKey>()
  const [isPending, startTransition] = useTransition()

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)

    if (!nextOpen) {
      setErrorKey(undefined)
      formRef.current?.reset()
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    setErrorKey(undefined)

    startTransition(async () => {
      const result = await createProjectRepositoryAction(
        slug,
        initialProjectsMutationState,
        formData,
      )

      if (result.status === "error") {
        setErrorKey(result.errorKey)
        showProjectsMutationError(tMutations, result.errorKey)
        return
      }

      formRef.current?.reset()
      setOpen(false)
      showProjectsMutationSuccess(tMutations("success.repositoryLinked"))
      router.refresh()
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button
          type="button"
          className={
            triggerClassName ??
            "inline-flex items-center gap-1.5 rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground hover:opacity-90"
          }
        >
          {t("linkRepo")}
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("linkDialog.title")}</DialogTitle>
          <DialogDescription>{t("linkDialog.description")}</DialogDescription>
        </DialogHeader>

        <form ref={formRef} className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="repository-org">{t("linkDialog.orgLabel")}</Label>
              <Input id="repository-org" name="org" required minLength={1} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="repository-name">{t("linkDialog.nameLabel")}</Label>
              <Input id="repository-name" name="name" required minLength={1} />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="repository-url">{t("linkDialog.urlLabel")}</Label>
              <Input id="repository-url" name="url" type="url" required />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="repository-description">
                {t("linkDialog.descriptionLabel")}
              </Label>
              <Textarea
                id="repository-description"
                name="description"
                required
                minLength={3}
                className="min-h-24"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="repository-default-branch">
                {t("linkDialog.defaultBranchLabel")}
              </Label>
              <Input
                id="repository-default-branch"
                name="defaultBranch"
                defaultValue="main"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="repository-last-synced-at">
                {t("linkDialog.lastSyncedAtLabel")}
              </Label>
              <Input id="repository-last-synced-at" name="lastSyncedAt" type="date" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="repository-stars">{t("linkDialog.starsLabel")}</Label>
              <Input id="repository-stars" name="stars" type="number" min={0} defaultValue={0} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="repository-open-prs">{t("linkDialog.openPrsLabel")}</Label>
              <Input
                id="repository-open-prs"
                name="openPrs"
                type="number"
                min={0}
                defaultValue={0}
              />
            </div>
          </div>

          <ProjectsMutationError errorKey={errorKey} t={tMutations} />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isPending}
            >
              {tMutations("cancel")}
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? tMutations("linking") : t("linkRepo")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
