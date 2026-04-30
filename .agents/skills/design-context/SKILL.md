---
name: design-context
description: "Carrega o contexto de design e spec técnica APENAS para a tela sendo construída no Team Hub. SEMPRE invoque esta skill quando o screen-builder precisar de contexto — ela substitui a leitura direta de design.md e front-end-spec.md. Carrega: tokens de design, componentes globais, padrões de interação, stack técnica, e apenas o spec da tela específica. Gatilhos: 'carregar contexto de design', 'load design context', chamado por screen-builder, qualquer tela do Team Hub."
user-invocable: false
---

# Design Context Loader — Team Hub

Esta skill carrega de forma **lazy** apenas o contexto necessário para construir uma tela específica do Team Hub. Substitui a leitura integral de `design.md` (2.2k linhas) e `front-end-spec.md` (1.3k linhas).

## Instrução de uso

Ao ser invocada pelo `screen-builder`, identifique qual tela está sendo construída e carregue **somente** os arquivos mapeados para ela abaixo. **Não carregue arquivos de outras telas.**

---

## Arquivos compartilhados — carregue SEMPRE (todas as telas exceto 404)

| Arquivo | Conteúdo |
|---------|----------|
| [tokens.md](./references/shared/tokens.md) | Todos os design tokens: cores, tipografia, espaçamento, radius, sombras, animações |
| [global-components.md](./references/shared/global-components.md) | Sidebar, SearchBar, NavLink, Button, Input, Textarea, Select, Skeleton, EmptyState, ErrorState, Spinner, Toast, Dialog, Tooltip, DropdownMenu, Badge, Tag, Checkbox, Toggle |
| [global-patterns.md](./references/shared/global-patterns.md) | Padrões globais: toasts, modals, erros, loading, hover/focus states, links externos |
| [tech-stack.md](./references/shared/tech-stack.md) | Stack, arquitetura, estrutura de diretórios, rendering strategies, API contracts, state management |

> **Para a tela 404**: carregue apenas `tokens.md` e `tech-stack.md` (sem sidebar, sem global components).

---

## Arquivos por tela — carregue APENAS o da tela em construção

> ⚠️ **Telas com refactor em andamento:** use o arquivo `.refactor.md` — ele contém o design atual aprovado. O arquivo original `.md` é a versão anterior (preservada como histórico).

| Tela | Rota | Arquivo da tela | Status |
|------|------|-----------------|--------|
| Hub Home | `/` | [hub-home.refactor.md](./references/screens/hub-home.refactor.md) | 🔄 refactor |
| Seção Interna | `/sections/[slug]` | [section-internal.refactor.md](./references/screens/section-internal.refactor.md) | 🔄 refactor |
| Busca | `/search` | [search.md](./references/screens/search.md) | ✅ done |
| CMS Dashboard | `/cms` | [cms-dashboard.md](./references/screens/cms-dashboard.md) | ✅ done |
| CMS Editor de Seção | `/cms/sections/new`, `/cms/sections/[id]` | [cms-section-editor.md](./references/screens/cms-section-editor.md) | ✅ done |
| CMS Editor de Sub-item | `/cms/sub-items/new`, `/cms/sub-items/[id]` | [cms-subitem-editor.md](./references/screens/cms-subitem-editor.md) | ✅ done |
| 404 | `not-found.tsx` | [not-found.md](./references/screens/not-found.md) | ✅ done |

### Nota sobre o campo `group` em SubItem

As telas Hub Home e Seção Interna dependem de um novo campo `group?: string` no modelo `SubItem`. O CMS Editor de Sub-item deve incluir um campo de texto para este valor. Consulte `section-internal.refactor.md` para detalhes do modelo de dados.

---

## Procedimento

1. Identifique qual tela o `screen-builder` está construindo
2. Carregue os 4 arquivos compartilhados (ou 2 para 404) **em paralelo**
3. Carregue o arquivo específico da tela **em paralelo** com os compartilhados
4. Entregue o contexto completo ao `screen-builder` — ele tem tudo que precisa para implementar a tela sem acessar `design.md` ou `front-end-spec.md` diretamente
