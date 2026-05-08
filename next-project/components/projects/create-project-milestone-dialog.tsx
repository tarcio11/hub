"use client"

import { useRef, useState, useTransition, type FormEvent } from "react"
import { Plus } from "lucide-react"
import { useTranslations } from "next-intl"
import { useRouter } from "@/i18n/routing"
import { createProjectMilestoneAction } from "@/app/[locale]/projects/actions"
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

const milestoneStatuses = [
  "planned",
  "in-progress",
  "completed",
  "blocked",
] as const

const selectClassName =
  "border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 aria-invalid:border-destructive flex h-9 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"

export function CreateProjectMilestoneDialog({ slug }: { slug: string }) {
  const formRef = useRef<HTMLFormElement>(null)
  const router = useRouter()
  const t = useTranslations("projectOverview")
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
      const result = await createProjectMilestoneAction(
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
      showProjectsMutationSuccess(tMutations("success.milestoneCreated"))
      router.refresh()
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="mt-2 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <Plus className="size-3.5" aria-hidden />
          <span>{t("milestone")}</span>
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("addMilestoneTitle")}</DialogTitle>
          <DialogDescription>{t("addMilestoneDescription")}</DialogDescription>
        </DialogHeader>

        <form ref={formRef} className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="milestone-title">{t("milestoneForm.titleLabel")}</Label>
            <Input id="milestone-title" name="title" required minLength={3} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="milestone-description">
              {t("milestoneForm.descriptionLabel")}
            </Label>
            <Textarea id="milestone-description" name="description" className="min-h-24" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="milestone-status">{t("milestoneForm.statusLabel")}</Label>
              <select
                id="milestone-status"
                name="status"
                className={selectClassName}
                defaultValue="planned"
              >
                {milestoneStatuses.map((status) => (
                  <option key={status} value={status}>
                    {t(`milestoneStatus.${status}`)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="milestone-due-date">{t("milestoneForm.dueDateLabel")}</Label>
              <Input id="milestone-due-date" name="dueDate" type="date" />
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
              {isPending ? tMutations("adding") : t("milestoneCta")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
