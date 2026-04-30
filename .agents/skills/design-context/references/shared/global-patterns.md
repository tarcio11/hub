# Padrões de Interação Globais — Team Hub

## Toasts (Notificações)

- **Posição:** `bottom-right`, `spacing-6` (24px) das bordas da viewport
- **Stack:** múltiplos toasts empilham verticalmente com `spacing-2` entre eles; mais recente no topo
- **Enter:** `translateX(calc(100% + 24px))→translateX(0), opacity 0→1` — `duration-slow` (300ms) — `ease-spring`
- **Exit:** `translateX(0)→translateX(calc(100% + 24px)), opacity 1→0` — `duration-normal` (200ms) — `ease-in`
- **Auto-dismiss:** 4000ms; pausado quando cursor está sobre o toast
- **Progress bar:** `width: 100%→0%` linear em 4000ms, `height: 2px`, cor semântica da variante
- **Z-index:** 999 (acima de modais em z: 50)

## Modals / Dialogs

- **Abertura:** focus trap ativado imediatamente; `body: overflow: hidden`
- **Primeiro foco:** primeiro elemento interativo dentro do dialog
- **Dismiss:** tecla Escape ou click no overlay fecha; body scroll retorna
- **Backdrop:** `color-bg-overlay` com `backdrop-filter: blur(2px)` opcional
- **Enter:** overlay e content animam simultaneamente (`duration-slow`, `ease-spring`)
- **Exit:** content sai primeiro, overlay logo depois (50ms delay) — `duration-normal`, `ease-in`
- **ARIA:** `role="dialog"`, `aria-modal="true"`, `aria-labelledby` apontando para o título

## Erros Globais

| Cenário                   | Tratamento                                                               |
| ------------------------- | ------------------------------------------------------------------------ |
| Erro de API 4xx           | Toast error com mensagem específica ("Não autorizado", "Não encontrado") |
| Erro de API 5xx           | Toast error + ErrorState banner inline na tela relevante                 |
| Erro de rede              | Toast warning "Sem conexão — verifique sua internet"                     |
| Erro de validação de form | Inline (helper text vermelho por campo) — sem toast                      |
| Rota 404                  | Tela 404 dedicada (fora do shell da aplicação)                           |
| Error boundary React      | Fallback full-page com ErrorState + botão "Recarregar"                   |

## Padrão de Loading

| Cenário                                  | Solução                                                               |
| ---------------------------------------- | --------------------------------------------------------------------- |
| Primeiro carregamento de dados de página | Skeleton (shape-preserving, shimmer)                                  |
| Refetch / revalidação silenciosa         | Spinner 16px no topo da lista ou badge "Atualizando..."               |
| Submit de formulário                     | Botão em loading state (spinner 16px), form com `pointer-events-none` |
| Transição de página                      | Opcional: spinner no breadcrumb ou fade-out da página anterior        |

**Regra:** Use Skeleton quando a shape do conteúdo é conhecida antecipadamente. Use Spinner quando a shape é dinâmica ou o tempo esperado é < 300ms.

## Hover States Globais

- **Timing:** `duration-fast` (100ms) para todos os hovers
- **Easing:** `ease-in-out`
- **Elevação de cards:** `shadow-sm → shadow-md` + `translateY(-1px)`
- **Links de texto:** cor muda para `color-text-brand`; underline aparece no hover
- **Botões:** background escurece um step na escala do token de cor
- **Itens de lista:** background → `color-bg-subtle`

## Focus States Globais

```css
:focus-visible {
  outline: 2px solid var(--color-border-focus); /* #5E6AD2 */
  outline-offset: 2px;
  border-radius: inherit;
}
```

- **Sempre visível** em navegação por teclado (`:focus-visible`, não `:focus`)
- **Nunca** remova o focus ring sem substituir por alternativa equivalente
- **Na sidebar (dark):** focus ring usa `rgba(129, 140, 248, 0.6)` (`color-sidebar-text-brand` com opacidade)

## Links Externos

- **Ícone:** `ExternalLink` (Lucide, 14px) à direita do texto
- **Target:** `target="_blank"`
- **Rel:** `rel="noopener noreferrer"`
- **Hover:** ícone `translateX(2px)` — `duration-fast` — `ease-out`
- **Cor:** `color-text-brand` com underline sutil
- **Acessibilidade:** `aria-label="[texto] (abre em nova aba)"` quando necessário
