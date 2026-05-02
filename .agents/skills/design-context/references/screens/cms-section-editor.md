# CMS Project Editor — `/cms/sections/new` · `/cms/sections/[id]`

> **Status:** done | **Versão:** 2.0 (dark rewrite)  
> **Componentes globais usados:** AppShell, Sidebar, PageHeader, Button, Input, Textarea, Select, Badge, Toast

## Propósito
Formulário de criação e edição de projetos (Sections). Nome, slug, descrição, status.

## Estrutura de Layout
Shell padrão. Content: `max-width 640px`, `padding 32px`.

## Zonas

### Zona: Page Header
```
Breadcrumb: "CMS" / "Projetos" / "Novo projeto" ou "Editar: [nome]"
h1: "Novo projeto" ou "Editar projeto" text-2xl font-semibold
```

### Zona: Formulário
```
display: flex, flex-col, gap: 20px
```

**Campo padrão:**
```
label: text-sm font-medium --color-text-primary, mb-4px
input/textarea: ver global-components → Input
helper: text-xs --color-text-tertiary, mt-4px
error: text-xs --color-error-text, mt-4px
```

Campos:
1. **Nome** (required) — Input texto, placeholder "Ex: Platform Engineering"
2. **Slug** (auto-gerado do nome, editável) — Input mono `--font-mono`, helper "Usado na URL: /sections/[slug]"
3. **Descrição** — Textarea 3 linhas, placeholder "Descreva o projeto em poucas palavras"
4. **Status** — Select: Ativo / Inativo

### Zona: Footer de Ações
```
margin-top: 32px, display: flex, justify-end, gap: 8px
border-top: 1px solid --color-border-default, padding-top: 20px
Cancelar: Button secondary
Salvar: Button primary
Loading state do Salvar: spinner inline + desabilitado
```

## Estados
- **Loading (edição):** skeleton dos campos
- **Sucesso:** Toast success "Projeto salvo", redirect para `/cms`
- **Erro de validação:** inline errors nos campos

## Dados e API
```
GET  /api/sections/:id   → preencher formulário (edit mode)
POST /api/sections       → criar
PATCH /api/sections/:id  → salvar edição
```
