"use client"

import { useRef, useState, useTransition, type FormEvent } from "react"
import { useTranslations } from "next-intl"
import { useRouter } from "@/i18n/routing"
import { createProjectArchitectureNoteAction } from "@/app/[locale]/projects/actions"
import { integrationLabel } from "@/components/status-icons"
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

const architectureSources = [
  "google-drive",
  "github",
  "kanbanize",
  "local",
] as const

const selectClassName =
  "border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 aria-invalid:border-destructive flex h-9 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"

export function CreateProjectArchitectureNoteDialog({
  slug,
  triggerClassName,
}: {
  slug: string
  triggerClassName?: string
}) {
  const formRef = useRef<HTMLFormElement>(null)
  const router = useRouter()
  const t = useTranslations("projectArchitecture")
  const tStatus = useTranslations("statusIcons")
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
      const result = await createProjectArchitectureNoteAction(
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
      showProjectsMutationSuccess(tMutations("success.architectureNoteCreated"))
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
          {t("addNote")}
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("noteDialog.title")}</DialogTitle>
          <DialogDescription>{t("noteDialog.description")}</DialogDescription>
        </DialogHeader>

        <form ref={formRef} className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="architecture-note-title">{t("noteDialog.titleLabel")}</Label>
            <Input id="architecture-note-title" name="title" required minLength={3} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="architecture-note-summary">{t("noteDialog.summaryLabel")}</Label>
            <Textarea
              id="architecture-note-summary"
              name="summary"
              required
              minLength={3}
              className="min-h-24"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="architecture-note-source">{t("noteDialog.sourceLabel")}</Label>
              <select
                id="architecture-note-source"
                name="source"
                className={selectClassName}
                defaultValue="google-drive"
              >
                {architectureSources.map((source) => (
                  <option key={source} value={source}>
                    {integrationLabel(source, tStatus)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="architecture-note-updated-at">
                {t("noteDialog.updatedAtLabel")}
              </Label>
              <Input id="architecture-note-updated-at" name="sourceUpdatedAt" type="date" />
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
              {isPending ? tMutations("adding") : t("addNote")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
