import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';

interface SubItemDocumentProps {
  content: string;
}

export function SubItemDocument({ content }: SubItemDocumentProps) {
  return (
    <div
      className="prose-content"
      style={{ color: 'var(--color-text-primary)' }}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={{
          h1: ({ children }) => (
            <h1
              className="mt-6 mb-4 text-2xl font-bold"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2
              className="mt-5 mb-3 text-xl font-semibold"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3
              className="mt-4 mb-2 text-lg font-semibold"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p
              className="mb-4 text-sm leading-relaxed"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul
              className="mb-4 list-disc pl-5 text-sm"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol
              className="mb-4 list-decimal pl-5 text-sm"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="mb-1 leading-relaxed">{children}</li>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 transition-colors"
              style={{
                color: 'var(--color-text-brand)',
                transitionDuration: 'var(--duration-fast)',
              }}
            >
              {children}
            </a>
          ),
          blockquote: ({ children }) => (
            <blockquote
              className="my-4 pl-4 text-sm italic"
              style={{
                borderLeft: '4px solid var(--color-brand-300)',
                color: 'var(--color-text-secondary)',
              }}
            >
              {children}
            </blockquote>
          ),
          pre: ({ children }) => (
            <pre
              className="my-4 overflow-x-auto p-4 text-sm"
              style={{
                backgroundColor: '#1E1E2E',
                color: '#CDD6F4',
                borderRadius: 'var(--radius-md)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              {children}
            </pre>
          ),
          code: ({ children, className }) => {
            const isBlock = Boolean(className?.startsWith('language-'));
            if (isBlock) {
              return (
                <code className={className} style={{ fontFamily: 'var(--font-mono)' }}>
                  {children}
                </code>
              );
            }
            return (
              <code
                className="px-1.5 py-0.5 text-sm"
                style={{
                  fontFamily: 'var(--font-mono)',
                  backgroundColor: 'var(--color-bg-muted)',
                  color: 'var(--color-text-primary)',
                  borderRadius: 'var(--radius-xs)',
                }}
              >
                {children}
              </code>
            );
          },
          table: ({ children }) => (
            <div className="my-4 overflow-x-auto">
              <table
                className="w-full text-sm"
                style={{
                  borderCollapse: 'collapse',
                  borderColor: 'var(--color-border-default)',
                }}
              >
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead style={{ backgroundColor: 'var(--color-bg-subtle)' }}>
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th
              className="px-3 py-2 text-left text-xs font-semibold tracking-wide"
              style={{
                color: 'var(--color-text-secondary)',
                borderBottom: '1px solid var(--color-border-default)',
              }}
            >
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td
              className="px-3 py-2 text-sm"
              style={{
                color: 'var(--color-text-secondary)',
                borderBottom: '1px solid var(--color-border-muted)',
              }}
            >
              {children}
            </td>
          ),
          hr: () => (
            <hr
              className="my-6"
              style={{ borderColor: 'var(--color-border-default)' }}
            />
          ),
          strong: ({ children }) => (
            <strong
              className="font-semibold"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {children}
            </strong>
          ),
          em: ({ children }) => (
            <em style={{ color: 'var(--color-text-secondary)' }}>{children}</em>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
