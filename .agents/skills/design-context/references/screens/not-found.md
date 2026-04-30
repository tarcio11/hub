# 404 — Not Found

**Estratégia de renderização:** Static
**Rota:** `src/app/not-found.tsx`

## Layout

Layout full-page centralizado vertical e horizontalmente, **sem sidebar** (fora do shell da aplicação):

```
┌────────────────────────────────────────────────────────────┐
│                                                            │
│                                                            │
│                        404                                 │
│                 Página não encontrada                      │
│        A página que você procura não existe ou            │
│                    foi movida.                             │
│                                                            │
│                 [ Voltar ao Hub ]                          │
│                                                            │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

## Zones

### 404 Content

| Elemento     | Especificação                                                                     |
| ------------ | --------------------------------------------------------------------------------- |
| Código "404" | `text-4xl` (36px), `weight-bold`, `color-text-tertiary`, `mb: spacing-2`          |
| Título       | `text-xl` (20px), `weight-semibold`, `color-text-primary`, `mb: spacing-3`        |
| Descrição    | `text-base`, `color-text-secondary`, `max-w: 320px`, text-center, `mb: spacing-6` |
| CTA          | Button primary "Voltar ao Hub" → `/`                                              |

**Textos:**

- Código: "404"
- Título: "Página não encontrada"
- Descrição: "A página que você procura não existe ou foi movida."

## Quando Esta Tela É Exibida

- Rota inexistente
- Seção inativa acessada por URL direta
- Item removido entre busca e clique (redirect aqui)

## Micro-interações da Tela

- Elementos entram em stagger com `opacity 0→1, translateY(8px)→0` — `duration-slow` (300ms) — `ease-out`
- Delays: código 0ms → título 80ms → descrição 160ms → CTA 240ms

## Acessibilidade

- `<h1>` é "Página não encontrada" (não o código "404")
- Código "404" pode ser `<p aria-hidden>` ou `<span>` — decorativo
- Sem trap de foco — navegação livre
- CTA acessível por Tab como primeiro elemento interativo
