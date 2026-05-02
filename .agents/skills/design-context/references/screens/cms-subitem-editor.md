# CMS Resource Editor — `/cms/sub-items/new?sectionId=xxx` · `/cms/sub-items/[id]`

> **Status:** done | **Versão:** 2.0 (dark rewrite)  
> **Componentes globais usados:** AppShell, Sidebar, PageHeader, Button, Input, Textarea, Select, Toggle, Toast

## Propósito
Formulário de criação e edição de recursos (SubItems). Título, tipo (doc/link), grupo, conteúdo/URL.

## Estrutura de Layout
Shell padrão. Content: `max-width 640px`, `padding 32px`.

## Zonas

### Zona: Page Header
```
Breadcrumb: "CMS" / "Projetos" / "[Nome Projeto]" / "Novo recurso"
h1: "Novo recurso" ou "Editar recurso"
```

### Zona: Formulário

Campos:
1. **Título** (required) — Input texto
2. **Projeto** (required) — Select com seções ativas (disabled se veio de ?sectionId)
3. **Tipo** — Toggle/Select: "Documento" | "Link externo"
4. **Grupo** — Select: Architecture | Documentation | Repository | Resources (e outros)  
   helper: "Define em qual tab do projeto este recurso aparece"
5. **Conteúdo** (condicional):
   - Se "Documento": Textarea markdown, `min-h: 200px`, `font-mono text-sm`
   - Se "Link externo": Input URL, placeholder "https://..."
6. **Ordem** — Input number, helper "Posição dentro do grupo"

### Zona: Footer de Ações
```
Cancelar: Button secondary
Salvar: Button primary
```

## Estados
- **Loading:** skeleton dos campos
- **Sucesso:** Toast success "Recurso salvo", redirect para `/cms`
- **Erro de validação:** inline errors

## Dados e API
```
GET  /api/sections (para select de projetos)
GET  /api/sub-items/:id  (edit mode)
POST /api/sub-items      (criar, body: { title, type, group, content/url, sectionId, order })
PATCH /api/sub-items/:id (editar)
```
