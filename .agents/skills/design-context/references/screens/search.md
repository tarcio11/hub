# Search — `/search`

> **Status:** done | **Versão:** 2.0 (dark rewrite)  
> **Componentes globais usados:** AppShell, Sidebar, PageHeader, Button, EmptyState, Skeleton, Badge

## Propósito
Busca global por projetos, documentos e recursos externos. Input centralizado, resultados agrupados por tipo.

## Estrutura de Layout
Shell padrão. Content: `max-width 720px`, `padding 32px`.

## Zonas

### Zona: Search Input
```
margin-bottom: 24px
input: width 100%, height 40px
       bg --color-bg-surface, border 1px solid --color-border-strong
       border-radius --radius-md, padding 10px 14px
       font-size text-base, color --color-text-primary
       placeholder: "Buscar projetos, documentos, links..." --color-text-tertiary
       focus: border --color-border-focus, shadow 0 0 0 2px rgba(94,106,210,0.20)
       icon: Search 18px --color-text-tertiary, posição left 12px
       padding-left: 40px (icon inside)
```

### Zona: Resultados
Agrupados: **Projetos** → **Documentos** → **Links externos**

**Group header:**
```
text-xs font-medium --color-text-tertiary uppercase tracking-wide
margin-bottom: 4px, margin-top: 20px (exceto primeiro)
```

**ResultRow:**
```
height: 40px, padding: 8px 12px
border-radius: --radius-sm
display: flex, items-center, gap-3
cursor: pointer
hover: bg --color-bg-surface
transition: background 100ms ease-out

icon: 16px --color-text-tertiary
title: text-sm --color-text-primary
snippet: text-xs --color-text-tertiary, truncate, flex-1
badge: <Badge> com tipo (Projeto | Doc | Link), ml-auto
```

## Estados
- **Sem query:** EmptyState icon=Search "Busque no hub" sem CTA
- **Loading:** 3× skeleton rows h-10 rounded-sm por grupo
- **Sem resultado:** EmptyState icon=SearchX "Nada encontrado para '[query]'"
- **Populado:** grupos + rows

## Micro-interações
- Input: debounce 300ms, mínimo 2 chars
- Resultados fade-in `opacity 0→1 150ms ease-out`

## Dados e API
```
GET /api/search?q=:query  (debounce 300ms, ≥2 chars)
→ SearchResult[]
```
