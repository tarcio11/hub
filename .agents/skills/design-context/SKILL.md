---
name: design-context
description: "Carrega o contexto de design e spec técnica APENAS para a tela sendo construída no Team Hub. SEMPRE invoque esta skill quando o screen-builder precisar de contexto. Esta versão redefine o produto no padrão visual do Linear: lista de projetos, workspace de projeto com tabs superiores, shell escuro premium, CMS administrativo no mesmo sistema visual, e mapeamento entre o modelo técnico atual (Section/SubItem) e a linguagem de produto (Project/Resource)."
user-invocable: false
---

# Design Context Loader — Team Hub

> **Versão:** 4.0
> **Gerado por:** luxury-ui-designer
> **Data:** 2026-04-30
> **Direção visual:** Dark Linear Clone · 100% dark · Inter + JetBrains Mono · densidade denso

Esta skill carrega de forma **lazy** apenas o contexto necessário para construir uma tela específica do Team Hub. A v4.0 é uma cópia fiel do Linear — **100% dark** em todos os planos (sidebar + content + forms), com paleta extraída do DOM real do Linear e sistema de tabs **totalmente dinâmico** por tipo de entidade.

Superfícies centrais:
- **lista de projetos** como porta de entrada do produto
- **workspace do projeto** com tabs superiores URLáveis e configuráveis por entidade

## Semântica do produto

O código atual ainda usa os nomes técnicos abaixo. O design novo muda a linguagem da interface, **não** o contrato de dados.

| Modelo técnico | Linguagem de produto |
|---|---|
| `Section` | Projeto |
| `SubItem` | Recurso |
| `SubItem.group` | Bucket semântico que decide a tab do projeto |

**Mapeamento padrão de grupos para tabs:**

- `Arquitetura`, `Architecture`, `System Design` → `architecture`
- `Documentação`, `Documentation`, `Guides` → `documentation`
- `Repositórios`, `Repository`, `Repo` → `repository`
- `Design`, `Links úteis`, `General`, `Geral` e qualquer grupo não mapeado → `resources`
- `overview` não depende de um grupo; ele agrega highlights das outras tabs

## Arquivos compartilhados — carregue SEMPRE

| Arquivo | Conteúdo |
|---------|----------|
| [tokens.md](./references/shared/tokens.md) | Tokens do sistema visual escuro: cores, tipografia, spacing, radius, sombras e motion |
| [global-components.md](./references/shared/global-components.md) | Componentes reutilizáveis: sidebar, tabs, rows, forms, feedbacks e primitives |
| [global-patterns.md](./references/shared/global-patterns.md) | Padrões globais: navegação, loading, modais, toasts, busca, acessibilidade e motion |
| [tech-stack.md](./references/shared/tech-stack.md) | Stack, mapeamento de rotas, contratos da API, convenções de implementação e IA |

> **Para a tela 404:** carregue apenas `tokens.md` e `tech-stack.md`.

## Telas

| Tela | Rota | Arquivo | Status |
|------|------|---------|--------|
| Projects Index | `/` | [projects-index.md](./references/screens/projects-index.md) | ✅ done |
| Project Workspace | `/sections/[slug]?tab=overview|architecture|documentation|repository|resources` | [project-detail.md](./references/screens/project-detail.md) | ✅ done |
| Search | `/search` | [search.md](./references/screens/search.md) | ✅ done |
| CMS Dashboard | `/cms` | [cms-dashboard.md](./references/screens/cms-dashboard.md) | ✅ done |
| CMS Project Editor | `/cms/sections/new`, `/cms/sections/[id]` | [cms-section-editor.md](./references/screens/cms-section-editor.md) | ✅ done |
| CMS Resource Editor | `/cms/sub-items/new`, `/cms/sub-items/[id]` | [cms-subitem-editor.md](./references/screens/cms-subitem-editor.md) | ✅ done |
| 404 | `not-found.tsx` | [not-found.md](./references/screens/not-found.md) | ✅ done |

## Procedimento

1. Identifique qual tela o `screen-builder` está construindo.
2. Carregue os 4 arquivos compartilhados **em paralelo**.
3. Carregue apenas o arquivo da tela solicitada **em paralelo** com os compartilhados.
4. Preserve a semântica técnica atual do código (`Section` e `SubItem`), mas implemente a linguagem visual nova de produto (`Project` e `Resource`).
5. **Não carregue** os arquivos legados `hub-home*.md` e `section-internal*.md` a menos que a tarefa seja revisar histórico.
