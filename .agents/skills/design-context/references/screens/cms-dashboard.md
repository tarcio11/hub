# CMS Dashboard — `/cms`

> **Status:** done | **Versão:** 2.0 (dark rewrite)  
> **Componentes globais usados:** AppShell, Sidebar, PageHeader, Button, Badge, Dropdown, EmptyState, Skeleton, Modal

## Propósito
Painel administrativo. Lista todos os projetos (ativos e inativos), permite criar, editar, reordenar e desativar.

## Estrutura de Layout
Shell padrão. Content: padding `24px 32px`. Sem max-width.

## Zonas

### Zona: Page Header
```
"CMS — Projetos" h1 text-2xl font-semibold --color-text-primary
"Gerenciar projetos e recursos do hub" text-sm --color-text-secondary mt-1
Ação: Button primary "+ Novo projeto" float right
```

### Zona: Filtro de Status
```
margin-bottom: 16px
3 botões ghost-pill: "Todos" · "Ativos" · "Inativos"
ativo: bg --color-bg-elevated border --color-border-strong text-primary
inativo: transparent text-secondary
```

### Zona: Tabela CMS
```
TableHeader: Nome | Recursos | Status | Ordem | Ações
grid: minmax(280px,1fr) 96px 110px 80px 100px
altura header: 34px
```

**CMSProjectRow:**
```
height: 40px, padding: 0 12px
display: grid, colunas acima, gap: 12px, align-items: center
border-bottom: 1px solid --color-border-muted
hover: bg --color-bg-surface
```

- **Nome:** text-sm font-medium --color-text-primary + slug text-xs --color-text-tertiary
- **Recursos:** contagem numérica text-sm --color-text-secondary
- **Status:** Badge variant success ("Ativo") ou default ("Inativo")
- **Ordem:** ↑↓ icon buttons ghost xs
- **Ações:** botões ghost xs Editar | Desativar (dropdown `···`)

## Estados
- **Vazio:** EmptyState FolderOpen "Nenhum projeto" CTA "+ Criar"
- **Loading:** 4× skeleton rows h-10
- **Confirmação de exclusão:** Modal pequeno (sm) com aviso + botão danger

## Dados e API
```
GET  /api/sections?status=all    → Section[]
PATCH /api/sections/:id/status   → toggle ativo/inativo
PUT   /api/sections/reorder      → nova ordem
DELETE /api/sections/:id         → remover (com confirm modal)
```
