# 404 Not Found — `not-found.tsx`

> **Status:** done | **Versão:** 2.0 (dark rewrite)  
> **Componentes globais usados:** tokens.md somente (tela standalone)

## Propósito
Página de erro 404. Sem sidebar — tela standalone centralizada.

## Layout
```
body: bg --color-bg-canvas (#08090A), full viewport
conteúdo: flex col, items-center, justify-center, gap-4, text-center
```

## Conteúdo
```
"404" text-6xl font-bold --color-text-disabled, letter-spacing tight
"Página não encontrada" text-xl font-semibold --color-text-primary, mt-2
"A página que você tentou acessar não existe." text-sm --color-text-secondary, mt-1
Button secondary "← Voltar ao início" mt-6 → link href="/"
```

## Micro-interação
- Page enter: `opacity 0 + translateY 8px → opacity 1 + translateY 0`, `250ms ease-out`
