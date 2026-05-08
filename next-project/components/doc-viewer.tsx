import ReactMarkdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"
import rehypeSlug from "rehype-slug"
import rehypeAutolinkHeadings from "rehype-autolink-headings"
import { DocSidebar, type NavItem } from "./doc-viewer/doc-sidebar"
import { DocTOC, type Heading } from "./doc-viewer/doc-toc"

export type { NavItem }

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

function extractHeadings(markdown: string): Heading[] {
  const regex = /^(#{2,3})\s+(.+)$/gm
  const headings: Heading[] = []
  let match: RegExpExecArray | null
  while ((match = regex.exec(markdown)) !== null) {
    const level = match[1].length as 2 | 3
    const text = match[2].replace(/\*\*|__|`/g, "").trim()
    headings.push({ level, text, id: slugify(text) })
  }
  return headings
}

interface DocViewerProps {
  markdownContent: string
  navItems?: NavItem[]
}

const mdComponents: Components = {
  blockquote({ children }) {
    return (
      <div className="not-prose my-6 flex gap-3 rounded-r-md border-l-[3px] border-primary bg-[oklch(0.22_0.005_260)] px-4 py-3 text-sm text-foreground">
        <span className="mt-0.5 shrink-0 text-primary">
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden
          >
            <circle
              cx="8"
              cy="8"
              r="7"
              fillOpacity="0.15"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M8 5v4M8 11v.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <span className="leading-relaxed">{children}</span>
      </div>
    )
  },
  a({ href, children, ...props }) {
    const isExternal = href?.startsWith("http")
    if (isExternal) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
          {children}
        </a>
      )
    }
    return (
      <a href={href} {...props}>
        {children}
      </a>
    )
  },
}

export function DocViewer({
  markdownContent,
  navItems,
}: DocViewerProps) {
  const headings = extractHeadings(markdownContent)
  const content = (
    <>
      <article className="min-w-0 max-w-[768px] flex-1">
        <div className="prose prose-lg prose-invert max-w-none">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[
              rehypeSlug,
              [rehypeAutolinkHeadings, { behavior: "append" }],
            ]}
            components={mdComponents}
          >
            {markdownContent}
          </ReactMarkdown>
        </div>
      </article>
      <DocTOC headings={headings} />
    </>
  )

  if (navItems?.length) {
    return (
      <div className="flex min-h-0 flex-1 overflow-hidden bg-background">
        <DocSidebar navItems={navItems} />
        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto flex max-w-[1100px] gap-8 px-8 py-10">
            {content}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-[1100px] px-8 py-10">
      <div className="flex gap-8">{content}</div>
    </div>
  )
}
