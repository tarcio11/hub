"use client"

import { useRef, useState, useTransition, type FormEvent } from "react"
import { Plus, Upload } from "lucide-react"
import { useTranslations } from "next-intl"
import { useRouter } from "@/i18n/routing"
import {
  createProjectDocumentLinkAction,
  uploadProjectDocumentAction,
} from "@/app/[locale]/projects/actions"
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
import {
  initialProjectsMutationState,
  type ProjectsMutationErrorKey,
} from "@/lib/projects-mutation-state"
import {
  showProjectsMutationError,
  showProjectsMutationSuccess,
} from "./projects-mutation-feedback"
import { ProjectsMutationError } from "./projects-mutation-error"

const linkSources = [
  "google-drive",
  "github",
  "kanbanize",
  "local",
] as const

const selectClassName =
  "border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 aria-invalid:border-destructive flex h-9 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"

export function ProjectDocumentationActions({
  slug,
}: {
  slug: string
}) {
  const linkFormRef = useRef<HTMLFormElement>(null)
  const uploadFormRef = useRef<HTMLFormElement>(null)
  const router = useRouter()
  const t = useTranslations("projectDocumentation")
  const tStatus = useTranslations("statusIcons")
  const tMutations = useTranslations("projectMutations")
  const [linkOpen, setLinkOpen] = useState(false)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [linkErrorKey, setLinkErrorKey] = useState<ProjectsMutationErrorKey>()
  const [uploadErrorKey, setUploadErrorKey] = useState<ProjectsMutationErrorKey>()
  const [isLinkPending, startLinkTransition] = useTransition()
  const [isUploadPending, startUploadTransition] = useTransition()

  function resetLinkState() {
    setLinkErrorKey(undefined)
    linkFormRef.current?.reset()
  }

  function resetUploadState() {
    setUploadErrorKey(undefined)
    uploadFormRef.current?.reset()
  }

  function handleLinkSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    setLinkErrorKey(undefined)

    startLinkTransition(async () => {
      const result = await createProjectDocumentLinkAction(
        slug,
        initialProjectsMutationState,
        formData,
      )

      if (result.status === "error") {
        setLinkErrorKey(result.errorKey)
        showProjectsMutationError(tMutations, result.errorKey)
        return
      }

      resetLinkState()
      setLinkOpen(false)
      showProjectsMutationSuccess(tMutations("success.documentLinkCreated"))
      router.refresh()
    })
  }

  function handleUploadSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    setUploadErrorKey(undefined)

    startUploadTransition(async () => {
      const result = await uploadProjectDocumentAction(
        slug,
        initialProjectsMutationState,
        formData,
      )

      if (result.status === "error") {
        setUploadErrorKey(result.errorKey)
        showProjectsMutationError(tMutations, result.errorKey)
        return
      }

      resetUploadState()
      setUploadOpen(false)
      showProjectsMutationSuccess(tMutations("success.documentUploaded"))
      router.refresh()
    })
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <Dialog
          open={uploadOpen}
          onOpenChange={(nextOpen) => {
            setUploadOpen(nextOpen)
            if (!nextOpen) {
              resetUploadState()
            }
          }}
        >
          <DialogTrigger asChild>
            <Button type="button" variant="outline" size="sm">
              <Upload className="size-3.5" />
              {t("upload")}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("uploadDialog.title")}</DialogTitle>
              <DialogDescription>{t("uploadDialog.description")}</DialogDescription>
            </DialogHeader>

            <form ref={uploadFormRef} className="space-y-4" onSubmit={handleUploadSubmit}>
              <div className="space-y-2">
                <Label htmlFor="upload-file">{t("uploadDialog.fileLabel")}</Label>
                <Input id="upload-file" name="file" type="file" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="upload-title">{t("uploadDialog.titleLabel")}</Label>
                <Input id="upload-title" name="title" />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="upload-author">{t("uploadDialog.authorLabel")}</Label>
                  <Input id="upload-author" name="author" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="upload-updated-at">
                    {t("uploadDialog.updatedAtLabel")}
                  </Label>
                  <Input id="upload-updated-at" name="sourceUpdatedAt" type="date" />
                </div>
              </div>

              <ProjectsMutationError errorKey={uploadErrorKey} t={tMutations} />

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    resetUploadState()
                    setUploadOpen(false)
                  }}
                  disabled={isUploadPending}
                >
                  {tMutations("cancel")}
                </Button>
                <Button type="submit" disabled={isUploadPending}>
                  {isUploadPending ? tMutations("uploading") : t("upload")}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog
          open={linkOpen}
          onOpenChange={(nextOpen) => {
            setLinkOpen(nextOpen)
            if (!nextOpen) {
              resetLinkState()
            }
          }}
        >
          <DialogTrigger asChild>
            <Button type="button" size="sm">
              <Plus className="size-3.5" />
              {t("addLink")}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("linkDialog.title")}</DialogTitle>
              <DialogDescription>{t("linkDialog.description")}</DialogDescription>
            </DialogHeader>

            <form ref={linkFormRef} className="space-y-4" onSubmit={handleLinkSubmit}>
              <div className="space-y-2">
                <Label htmlFor="document-link-title">{t("linkDialog.titleLabel")}</Label>
                <Input id="document-link-title" name="title" required minLength={3} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="document-link-source">{t("linkDialog.sourceLabel")}</Label>
                  <select
                    id="document-link-source"
                    name="source"
                    className={selectClassName}
                    defaultValue="google-drive"
                  >
                    {linkSources.map((source) => (
                      <option key={source} value={source}>
                        {integrationLabel(source, tStatus)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="document-link-updated-at">
                    {t("linkDialog.updatedAtLabel")}
                  </Label>
                  <Input
                    id="document-link-updated-at"
                    name="sourceUpdatedAt"
                    type="date"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="document-link-url">{t("linkDialog.urlLabel")}</Label>
                <Input id="document-link-url" name="url" type="url" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="document-link-author">{t("linkDialog.authorLabel")}</Label>
                <Input id="document-link-author" name="author" />
              </div>

              <ProjectsMutationError errorKey={linkErrorKey} t={tMutations} />

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    resetLinkState()
                    setLinkOpen(false)
                  }}
                  disabled={isLinkPending}
                >
                  {tMutations("cancel")}
                </Button>
                <Button type="submit" disabled={isLinkPending}>
                  {isLinkPending ? tMutations("linking") : t("addLink")}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

    </div>
  )
}
