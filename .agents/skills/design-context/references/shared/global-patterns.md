# Global Patterns — Team Hub v4.0

---

## Padrão de Navegação

### App Shell
- Sidebar fixa 240px à esquerda, sempre visível
- Content area fluida com `overflow-y: auto`
- URL é a fonte de verdade para estado ativo na sidebar e tabs

### Sidebar — Active State
- Item ativo determinado por `pathname` (Next.js `usePathname`)
- `/` → "Projetos" ativo
- `/sections/[slug]` → slug correspondente ativo na sidebar (se listado)
- `/cms/*` → "CMS" ativo
- `/search` → "Busca" ativo

### Tab System — Padrão Dinâmico
- Tab ativa determinada por `?tab=` query param
- Ausência de param → primeira tab da `EntityConfig.tabs[]` como default
- Transição de tab: content fade `opacity 0→1` em `100ms ease-out`, sem reload de página
- URL é atualizada com `router.push` para compartilhamento

---

## Loading States

### Page Loading — Skeleton Map

**Projects Index:**
```
Header skeleton: w-32 h-6 (título) + w-20 h-4 (subtítulo)
Row skeletons: 5×
  - checkbox: w-4 h-4
  - nome: w-48 h-4 + w-32 h-3 (descrição)
  - status: w-20 h-5 (badge)
  - recursos: w-8 h-4 (número)
  - links: w-8 h-4
```

**Project Detail:**
```
Project header: w-8 h-8 (icon) + w-64 h-7 (nome) + w-96 h-4 (descrição)
Tab bar: 5 tabs w-20 h-4 cada
Tab content: depende da tab
```

Skeleton padrão: `animate-shimmer` (ver global-components → Skeleton).

### Inline Loading
- Botões com ação assíncrona: substituir label por `<Spinner size={14} />` + desabilitar
- Spinner: círculo `border-2 border-white/20 border-t-white/80`, `animate-spin`, 14–16px

---

## Empty States por Contexto

| Tela / Tab          | Ícone    | Título                    | Subtítulo                             | CTA                    |
|---------------------|----------|---------------------------|---------------------------------------|------------------------|
| Projects — vazio    | FolderOpen | Nenhum projeto ainda    | Crie o primeiro projeto do hub        | + Novo projeto         |
| Tab Architecture    | Layers   | Sem arquitetura            | Adicione docs de arquitetura via CMS  | Ir para CMS            |
| Tab Documentation   | FileText | Sem documentação           | Adicione documentação via CMS         | Ir para CMS            |
| Tab Repository      | GitBranch| Sem repositórios           | Adicione links de repositório via CMS | Ir para CMS            |
| Tab Resources       | Link2    | Sem recursos               | Adicione recursos via CMS             | Ir para CMS            |
| Search — sem query  | Search   | Busque no hub              | Encontre projetos, docs e recursos    | — (sem CTA)            |
| Search — sem result | SearchX  | Nada encontrado            | Tente outros termos                   | — (sem CTA)            |

---

## Error States

**Erro de rede/servidor:**
```
Banner no topo da content area
bg: --color-error-bg
border-bottom: 1px solid --color-error-border
padding: 10px 32px
text: --color-error-text text-sm
ação: botão ghost "Tentar novamente"
```

**Not Found (404):** ver `not-found.md`.

**Erro inline em formulário:**
```
border do input: --color-error-border
mensagem abaixo do input: text-xs --color-error-text, margin-top 4px
```

---

## Modal / Dialog — Padrão de Uso

1. Backdrop: `--color-bg-backdrop` com `blur(4px)`, fecha modal ao clicar
2. Fechar: botão X top-right + tecla `Escape`
3. Enter: `scale 0.97→1 + opacity 0→1`, `200ms ease-out`
4. Exit: `scale 1→0.97 + opacity 1→0`, `150ms ease-in`
5. Scroll interno se conteúdo ultrapassar `80vh`
6. Footer com ações: sempre `justify-end`, gap-2, bouton primário último

---

## Toast — Padrão de Posicionamento

- Posição: `bottom-right`, `margin: 16px`
- Stack: máximo 3 toasts visíveis; mais antigo sai primeiro
- Auto-dismiss: 4s (info/success), 6s (warning), 8s (error) ou manual
- Enter: slide-up from bottom + `opacity 0→1`, `200ms ease-out`
- Exit: fade + slide-down, `150ms ease-in`

---

## Hover em Rows/Items — Padrão Global

Todo elemento clicável de lista (ProjectListRow, ResourceRow, SidebarItem):
- `transition: background 100ms ease-out`
- Hover: mostrar ações contextuais (ícones) com `opacity 0→1 100ms`
- Cursor: `pointer`
- Não usar `outline` nativo — usar ring customizado em focus

---

## Foco / Acessibilidade

- Focus ring: `outline: 2px solid --color-border-focus; outline-offset: 1px`
- Ordem de tab: sidebar → main content → actions
- ARIA: `role="navigation"` na sidebar, `role="main"` no content, `role="tablist"` nas tabs
- Contraste WCAG AA: `#F7F8F8` sobre `#08090A` = 18.4:1 ✅ | `#8A8F98` sobre `#08090A` = 5.2:1 ✅ | brand `#5E6AD2` sobre `#08090A` = 4.6:1 ✅

---

## Atalhos de Teclado Globais

| Atalho    | Ação                         |
|-----------|------------------------------|
| `/`       | Focar barra de busca         |
| `Escape`  | Fechar modal/dropdown aberto |

