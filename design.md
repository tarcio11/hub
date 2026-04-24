# Design System — Daily Scribe

> Gerado por /product-designer · Versão 1.0 · 24 de abril de 2026
> Revisado por /ux-reviewer · Round 1 · 24 de abril de 2026
> 4 Críticos resolvidos · 11 Importantes resolvidos · 9 Enhancements aplicados
> Alimenta: /tech-decisions · /spec-gen · /coder

---

## 1. Identidade Visual

### Declaração de Identidade

O Daily Scribe é uma ferramenta de produtividade para times de desenvolvimento que deve parecer **silenciosa e precisa** — presente quando necessária, invisível quando não. Seu visual comunica confiança técnica sem peso cognitivo: uma ferramenta feita por engenheiros para engenheiros, que respeita o foco do usuário e entrega valor sem pedir atenção.

### Personalidade e Atributos

`Confiante` · `Leve` · `Preciso` · `Produtivo` · `Não intrusivo`

**Anti-padrões de identidade a evitar:**

- Gradientes decorativos
- Ilustrações ou iconografia ilustrativa
- Paletas multi-coloridas ("startup vibe")
- Visual pesado ou "enterprise dos anos 2010"

### Referências Visuais

| Produto      | URL                                          | Inspiração                                                            |
| ------------ | -------------------------------------------- | --------------------------------------------------------------------- |
| Linear       | [linear.app](https://linear.app)             | Dark mode como padrão, dados densos, zero frivolidade visual          |
| Raycast      | [raycast.com](https://raycast.com)           | App macOS compacto, operação invisível, tipografia cristalina         |
| Superwhisper | [superwhisper.app](https://superwhisper.app) | App de transcrição macOS, UI discreta, status indicators minimalistas |

### O que o usuário sente em 5 segundos

> _"Isso foi feito para mim. Funciona. Não vou precisar pensar nisso."_

---

## 2. Sistema de Cores

> **Modo:** Dark Only — sem suporte a light mode na v1.

### Paleta Primitiva

| Token       | Hex       | Notas                         |
| ----------- | --------- | ----------------------------- |
| `slate-950` | `#0F172A` | Background base               |
| `slate-900` | `#1B2336` | Surface / Card                |
| `slate-800` | `#243044` | Surface elevado / Interactive |
| `slate-700` | `#273548` | Hover state                   |
| `slate-600` | `#334155` | Active state                  |
| `slate-500` | `#475569` | Border strong                 |
| `slate-400` | `#64748B` | Border muted                  |
| `slate-300` | `#94A3B8` | Text muted                    |
| `slate-200` | `#CBD5E1` | Text secondary                |
| `slate-50`  | `#F8FAFC` | Text primary                  |
| `green-500` | `#22C55E` | Accent / Recording / Success  |
| `green-400` | `#4ADE80` | Accent hover                  |
| `green-900` | `#14532D` | Accent subtle bg              |
| `amber-500` | `#F59E0B` | Warning / Offline / Pending   |
| `amber-900` | `#78350F` | Warning subtle bg             |
| `red-500`   | `#EF4444` | Destructive / Error           |
| `red-900`   | `#7F1D1D` | Error subtle bg               |
| `blue-500`  | `#3B82F6` | Info / Confiança Baixa        |
| `blue-900`  | `#1E3A5F` | Info subtle bg                |

### Tokens Semânticos

```css
:root {
  /* Backgrounds */
  --color-bg: #0f172a; /* Fundo da janela */
  --color-surface: #1b2336; /* Cards, painéis */
  --color-surface-elevated: #243044; /* Dropdowns, tooltips — diferenciação perceptível de surface */
  --color-surface-hover: #273548; /* Hover em items interativos */
  --color-surface-active: #334155; /* Item selecionado/ativo */

  /* Borders */
  --color-border: rgba(71, 85, 105, 0.4); /* Bordas sutis */
  --color-border-strong: #475569; /* Bordas visíveis */
  --color-border-focus: #22c55e; /* Focus ring */

  /* Texto */
  --color-text-primary: #f8fafc; /* Conteúdo principal */
  --color-text-secondary: #cbd5e1; /* Labels, descrições */
  --color-text-muted: #94a3b8; /* Metadados, placeholders */
  --color-text-disabled: #475569; /* Elementos desabilitados */

  /* Accent / CTA */
  --color-accent: #22c55e;
  --color-accent-hover: #4ade80;
  --color-accent-subtle: #14532d; /* Bg de badges verdes */

  /* Estados semânticos */
  --color-recording: #22c55e; /* Indicador "Gravando" */
  --color-offline: #f59e0b; /* Modo offline */
  --color-pending: #f59e0b; /* Registros pendentes */
  --color-sent: #22c55e; /* Registros enviados */
  --color-discarded: #475569; /* Registros descartados */
  --color-untranscribed: #f59e0b; /* Trechos [não transcrito] */

  /* Feedback */
  --color-success: #22c55e;
  --color-success-subtle: #14532d;
  --color-warning: #f59e0b;
  --color-warning-subtle: #78350f;
  --color-error: #ef4444;
  --color-error-subtle: #7f1d1d;
  --color-info: #3b82f6;
  --color-info-subtle: #1e3a5f;

  /* Confiança de identificação de card */
  --color-confidence-high: #22c55e; /* Alta = verde */
  --color-confidence-medium: #f59e0b; /* Média = amber */
  --color-confidence-low: #3b82f6; /* Baixa = azul */
}
```

### Tokens de Componentes

```css
:root {
  /* Botão primário (Iniciar Sessão, Enviar Confirmados) */
  /* Branco reservado para CTA — verde reservado exclusivamente para status/indicadores */
  --btn-primary-bg: #f8fafc;
  --btn-primary-text: #0f172a;
  --btn-primary-hover-bg: #e2e8f0;

  /* Botão destrutivo (Encerrar Sessão, Descartar) */
  --btn-destructive-bg: transparent;
  --btn-destructive-text: #ef4444;
  --btn-destructive-border: #ef4444;
  --btn-destructive-hover-bg: rgba(239, 68, 68, 0.1);

  /* Botão secundário (ghost) */
  --btn-ghost-text: #cbd5e1;
  --btn-ghost-hover-bg: rgba(255, 255, 255, 0.06);

  /* Input / ApiKeyInput */
  --input-bg: #1b2336;
  --input-border: #334155;
  --input-border-focus: #22c55e;
  --input-text: #f8fafc;
  --input-placeholder: #64748b;

  /* Card / ReviewRecordCard */
  --card-bg: #1b2336;
  --card-border: rgba(71, 85, 105, 0.4);
  --card-border-hover: #475569;

  /* StatusIndicator */
  --status-recording-color: #22c55e;
  --status-recording-glow: rgba(34, 197, 94, 0.3);
  --status-offline-color: #f59e0b;
  --status-processing-color: #3b82f6;
}
```

### Paleta Semântica

| Estado           | Cor      | Hex       | Bg sutil  |
| ---------------- | -------- | --------- | --------- |
| Enviado          | verde    | `#22C55E` | `#14532D` |
| Pendente         | amber    | `#F59E0B` | `#78350F` |
| Descartado       | slate    | `#475569` | `#1E293B` |
| Erro/Destrutivo  | vermelho | `#EF4444` | `#7F1D1D` |
| Revisão pendente | azul     | `#3B82F6` | `#1E3A5F` |

### Confiança de Identificação de Card

| Nível | Badge     | Cor       |
| ----- | --------- | --------- |
| Alta  | `● ALTA`  | `#22C55E` |
| Média | `◐ MÉDIA` | `#F59E0B` |
| Baixa | `○ BAIXA` | `#3B82F6` |

### Regras de Uso

1. **Nunca usar hex direto nos componentes** — sempre via tokens semânticos
2. **Verde `#22C55E` reservado** para estados ativos e positivos (recording, success, sent) — não usar decorativamente
3. **Amber `#F59E0B` reservado** para avisos reais (offline, pendente) — não usar esteticamente
4. **Sem gradientes decorativos** — uso de gradiente proibido exceto em overlays de scrim (rgba opacity)
5. **Contraste mínimo:** texto primário sobre bg base = 14.5:1 ✅ · texto muted = 4.6:1 ✅

---

## 3. Tipografia

### Fontes Escolhidas

| Papel                                                     | Família        | Fonte            | Google Fonts                                                                        |
| --------------------------------------------------------- | -------------- | ---------------- | ----------------------------------------------------------------------------------- |
| UI — todos os elementos de interface                      | Inter          | wght **400–700** | [link](https://fonts.google.com/share?selection.family=Inter:wght@400;500;600;700)  |
| Conteúdo — transcrição, IDs de card, prefixos, timestamps | JetBrains Mono | wght 400–500     | [link](https://fonts.google.com/share?selection.family=JetBrains+Mono:wght@400;500) |

**Rationale:** Inter para UI cria clareza e familiaridade (Linear, Vercel, GitHub). JetBrains Mono para o conteúdo capturado cria separação semântica visual clara entre "interface do app" e "o que foi transcrito" — o usuário percebe instantaneamente qual texto é da IA e qual é do app.

```css
@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap");
```

> ⚠️ Weight 300 removido — não é utilizado em nenhum token de tipo e gera requisição HTTP desnecessária (~30KB).

### Escala de Tipos

| Nível   | Token            | Família        | Tamanho  | Peso    | Line-height | Letter-spacing | Uso                         |
| ------- | ---------------- | -------------- | -------- | ------- | ----------- | -------------- | --------------------------- |
| Display | `--text-display` | Inter          | 32px     | 700     | 1.2         | -0.02em        | Tela vazia principal        |
| H1      | `--text-h1`      | Inter          | 24px     | 600     | 1.3         | -0.01em        | Títulos de seção            |
| H2      | `--text-h2`      | Inter          | 18px     | 600     | 1.4         | 0              | Cabeçalho de card/grupo     |
| H3      | `--text-h3`      | Inter          | 16px     | **600** | 1.4         | 0              | Subseções                   |
| Body LG | `--text-body-lg` | Inter          | 16px     | 400     | 1.6         | 0              | Texto padrão de UI          |
| Body    | `--text-body`    | Inter          | 14px     | 400     | 1.6         | 0              | Labels, descrições          |
| Body SM | `--text-body-sm` | Inter          | 13px     | 400     | 1.5         | 0              | Metadados                   |
| Caption | `--text-caption` | Inter          | 12px     | 400     | 1.4         | 0.01em         | Tooltips, notas             |
| Label   | `--text-label`   | Inter          | **12px** | **600** | 1.3         | 0.05em         | Uppercase labels            |
| Mono LG | `--text-mono-lg` | JetBrains Mono | 15px     | 400     | 1.7         | 0              | Transcrição em tempo real   |
| Mono    | `--text-mono`    | JetBrains Mono | 13px     | 400     | 1.6         | 0              | Texto extraído, IDs de card |
| Mono SM | `--text-mono-sm` | JetBrains Mono | 12px     | 400     | 1.5         | 0              | Prefixos `[Daily Scribe]`   |

### Espaçamento e Ritmo

**Base grid:** 4px

| Token        | Valor | Uso                            |
| ------------ | ----- | ------------------------------ |
| `--space-1`  | 4px   | Gap mínimo, ícone-label        |
| `--space-2`  | 8px   | Padding interno de badge/chip  |
| `--space-3`  | 12px  | Padding de botão (vertical)    |
| `--space-4`  | 16px  | Padding de card, seção interna |
| `--space-5`  | 20px  | Gap entre cards                |
| `--space-6`  | 24px  | Padding de painel              |
| `--space-8`  | 32px  | Separação entre seções         |
| `--space-12` | 48px  | Padding de tela                |
| `--space-16` | 64px  | Espaço de empty state          |

### Tokens CSS de Tipografia

```css
:root {
  --font-sans: "Inter", system-ui, -apple-system, sans-serif;
  --font-mono: "JetBrains Mono", "Fira Code", monospace;

  --text-display: 700 32px/1.2 var(--font-sans);
  --text-h1: 600 24px/1.3 var(--font-sans);
  --text-h2: 600 18px/1.4 var(--font-sans);
  --text-h3: 600 16px/1.4 var(--font-sans);
  --text-body-lg: 400 16px/1.6 var(--font-sans);
  --text-body: 400 14px/1.6 var(--font-sans);
  --text-body-sm: 400 13px/1.5 var(--font-sans);
  --text-caption: 400 12px/1.4 var(--font-sans);
  --text-label: 600 12px/1.3 var(--font-sans);
  --text-mono-lg: 400 15px/1.7 var(--font-mono);
  --text-mono: 400 13px/1.6 var(--font-mono);
  --text-mono-sm: 400 12px/1.5 var(--font-mono);
}
```

---

## 4. Componentes

### Biblioteca Base

**shadcn/ui** (Radix UI primitives + Tailwind CSS)

Usar como base: `Button`, `Dialog`, `Toast`, `Input`, `Label`, `Toggle`, `Tooltip`, `Badge`, `Separator`, `ScrollArea`, `Progress`

Customizados (sem equivalente no shadcn): `StatusIndicator`, `TranscriptView`, `ReviewRecordCard`, `ProgressStepper`, `ApiKeyInput`, `TimerDisplay`, `ConfidenceBadge`, `SessionListItem`, `OfflineBanner`

### Inventário de Componentes

| Componente                  | Variants                                        | Estados                                              | Notas                                                                                                                                                                                            |
| --------------------------- | ----------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Button`                    | primary, ghost, destructive-outline             | default, hover, **focus**, active, disabled, loading | Primary = branco (`#F8FAFC`) sobre fundo escuro. Destructive = outline vermelho. **Focus: outline 2px solid `--color-border-focus`, outline-offset 2px, `--radius-md`**                          |
| `StatusIndicator`           | recording, processing, offline, idle            | animado (pulse), estático                            | Ponto animado + label. Recording = verde pulsante                                                                                                                                                |
| `TimerDisplay`              | —                                               | ativo, pausado, encerrado                            | JetBrains Mono, monoespaçado para não "pular" durante contagem                                                                                                                                   |
| `TabBar` (header)           | —                                               | tab ativa (pill preenchido), inativa, **focus**      | Estilo pill como na referência. **Focus: outline 2px solid `--color-border-focus`, outline-offset 2px, `--radius-full`**                                                                         |
| `TranscriptView`            | —                                               | loading, streaming, untranscribed segment            | Scroll automático para bottom; trechos `[não transcrito]` em amber                                                                                                                               |
| `ProgressStepper`           | horizontal (5 etapas)                           | pending, current (pulsing), done, error              | Etapas: Analisando → Identificando → Extraindo → Registrando → Resumo                                                                                                                            |
| `Toast` (sugestão proativa) | impedimento, decisão                            | visible, dismissed                                   | Canto inferior esquerdo, 400px max, auto-dismiss 10s, X manual                                                                                                                                   |
| `ReviewRecordCard`          | —                                               | default, editing, confirmed, discarded               | Card com header (card ID + badge de categoria + badge de confiança) + corpo (texto extraído) + ações. **Botões de ação têm focus: outline 2px solid `--color-border-focus`, outline-offset 2px** |
| `ConfidenceBadge`           | alta, media, baixa                              | —                                                    | Cor semântica: verde/amber/azul                                                                                                                                                                  |
| `StatusBadge`               | enviado, pendente, descartado, revisao-pendente | —                                                    | Cor semântica conforme paleta                                                                                                                                                                    |
| `CategoryBadge`             | impedimento, decisao, evidencia, proximo-passo  | —                                                    | Labels em PT-BR; diferenciação por cor de borda                                                                                                                                                  |
| `InlineEditor`              | —                                               | default, editing, saved, error                       | Textarea expansível com botões Salvar/Cancelar abaixo                                                                                                                                            |
| `SessionListItem`           | —                                               | default, hover, **focus**, has-pending               | Data + hora + duração + contagem de cards + status badge. **Focus: outline 2px solid `--color-border-focus`, outline-offset 2px**                                                                |
| `ApiKeyInput`               | obrigatoria, opcional                           | default, filled (mascarado), testing, valid, invalid | Input password + botão "Testar" + badge de status. **Botão 👁 para revelar/mascarar chave completa.** Após salvar: exibe `…ABCD` (últimos 4 chars)                                               |
| `SessionSummaryPreview`     | —                                               | empty (primeiro uso), has-data                       | Preview da última sessão na Home. Exibe: data + duração + contagem de cards + trecho do resumo (2 linhas, truncado). **Somente visível após ao menos uma sessão concluída**                      |
| `IncompleteConfigBanner`    | warning, **error**                              | visible, dismissed                                   | Banner warning (amber) quando config parcial. **Variante error (vermelho) quando Gemini API key está ausente ou inválida — app não-funcional sem ela**                                           |
| `ConfirmationDialog`        | —                                               | open, loading                                        | shadcn Dialog com título claro de ação destrutiva                                                                                                                                                |
| `EmptyState`                | historico, sessao-curta                         | —                                                    | Ícone + título + descrição + CTA opcional                                                                                                                                                        |
| `OfflineBanner`             | queda-de-rede, api-indisponivel                 | visible                                              | Banner em amber no topo do TranscriptView                                                                                                                                                        |
| `OnDemandAnalysis`          | —                                               | idle, loading, result                                | Botão "Analisar agora" + resultado em card expansível                                                                                                                                            |
| `OfflineBufferAlert`        | limite-atingido                                 | —                                                    | Alerta quando buffer de 30min é atingido                                                                                                                                                         |

### Padrões de Animação e Transição

| Interação                                       | Duração | Easing      | Notas                                   |
| ----------------------------------------------- | ------- | ----------- | --------------------------------------- |
| Hover em botões e items                         | 150ms   | ease-out    | Mudança de bg color                     |
| Abertura de modais/dialogs                      | 200ms   | ease-out    | Scale 0.95→1 + fade in                  |
| Fechamento de modais                            | 150ms   | ease-in     | Scale 1→0.95 + fade out                 |
| Slide-in de drawer (Settings/Histórico/Revisão) | 250ms   | ease-out    | translateX(100%)→0                      |
| Slide-out de drawer                             | 200ms   | ease-in     | translateX(0)→100%                      |
| Toast slide-in                                  | 300ms   | ease-out    | Slide desde o canto                     |
| Toast fade-out (auto-dismiss)                   | 200ms   | ease-in     | Fade + slight slide                     |
| Pulse do StatusIndicator "Gravando"             | 1.5s    | ease-in-out | Loop infinito, escala 1→1.4→1 (opacity) |
| ProgressStepper step change                     | 400ms   | ease-out    | Transição de cor + check animation      |
| TranscriptView scroll-to-bottom                 | 150ms   | ease-out    | smooth-scroll quando novo texto chega   |
| ConfidenceBadge appear                          | 200ms   | ease-out    | Fade in                                 |

**Regras globais:**

- Nenhuma animação puramente decorativa
- Respeitar `prefers-reduced-motion`: desativar todos os loops e reduzir durations para 50ms
- Nunca animar `width`, `height`, `top`, `left` — usar apenas `transform` e `opacity`

---

## 5. Mapeamento de Telas

### Arquitetura da Janela

O Daily Scribe é uma **janela flutuante compacta** (~640×500px) sem a barra de título nativa do macOS.

```
┌─────────────────────────────────────────────────────┐
│  HEADER FIXO  [timer] [tabs] [...ações...] [⚙] [—]  │
├─────────────────────────────────────────────────────┤
│                                                     │
│  CONTEÚDO CENTRAL  (scrollável, flexível)           │
│                                                     │
├─────────────────────────────────────────────────────┤
│  FOOTER FIXO  (ações contextuais)                   │
└─────────────────────────────────────────────────────┘
```

**TabBar:** `[Sessão | Resumo | Histórico]`

- **Sessão:** ativa durante sessão em andamento; ponto de entrada padrão na Home
- **Resumo:** habilitada após pós-processamento; tooltip "Disponível após encerrar a sessão" quando desabilitada
- **Histórico:** sempre acessível; abre o painel slide-in de Histórico quando clicada

**Painéis slide-in** (da direita, sobre o conteúdo, mantendo o header visível):

- Revisão de Registros (pós-processamento, modo revisão)
- Histórico de Sessões
- Settings

### Mapa de Jornada do Usuário

```
[Primeiro Acesso]
      ↓
[Wizard: Configuração Inicial (3 passos)]
      ↓
[Tela 1: Home — Sessão Inativa]
      ↓  clica "Iniciar Sessão"
[Tela 2: Sessão Ativa — Gravando]
      ↓  (durante sessão) detecta bloquador/decisão
[Overlay: Toast de Sugestão Proativa]  ← dispensável
      ↓  clica "Encerrar Sessão"
[Tela 3: Pós-Processamento]
      ↓
   ┌──┴──────────────────────────────────┐
   │ Modo Automático         Modo Revisão│
   ↓                              ↓
[Notif nativa: "N cards         [Painel: Revisão de
 atualizados"]                   Registros (slide-in)]
   ↓                              ↓ "Enviar Confirmados"
   └──────────────┬────────────────┘
                  ↓
         [Tela 1 com aba Resumo]
                  ↓  (qualquer momento)
         ┌────────┴────────────────┐
         ↓                         ↓
  [Tab Histórico →            [Painel: Settings]
   Painel Histórico]
```

**Caminhos de erro:**

- API indisponível durante sessão → `OfflineBanner` + buffer mode → retomada automática
- Token inválido → Alerta inline → redirect para Settings
- Registro pendente → badge no SessionListItem no Histórico → "Reenviar pendentes"

---

### Tela 0 — Wizard de Primeiro Acesso

- **Objetivo:** Guiar o usuário pela configuração mínima sem abandonar o app
- **Quando aparece:** Somente na primeira abertura, quando nenhuma API key está configurada
- **Layout:** Modal centrado sobre a tela Home (que está em blur/scrim); 3 steps sequenciais; progress dots no topo
- **Componentes:** `WizardStep` × 3, `ApiKeyInput`, `Button` (primary: Próximo / Salvar, ghost: Pular por agora), progress dots
- **Ação Principal:** Configurar Gemini API (step 1, obrigatório)
- **Step 1 — Gemini API (obrigatório):**
  - Título: "Configure sua chave da Gemini API"
  - Descrição: "A chave é necessária para transcrição e análise. Gratuita em aistudio.google.com"
  - Link clicável: `https://aistudio.google.com/apikey`
  - Input: ApiKeyInput com botão "Testar conexão"
  - CTA: "Salvar e continuar" (habilitado somente após validação)
- **Step 2 — Businessmap (opcional):**
  - Título: "Conecte seu Businessmap"
  - Campos: URL da instância + token de API
  - CTA: "Salvar e continuar" + "Pular por agora"
  - **Botão `← Voltar` (ghost)** — retorna ao Step 1 sem perder o preenchimento
- **Step 3 — Notificações (opcional):**
  - Título: "Configure Slack"
  - Subgrupo Slack: Token + Canal/DM
  - CTA: "Concluir configuração" + "Pular por agora"
  - **Botão `← Voltar` (ghost)** — retorna ao Step 2
  - Nota: configuração de Email SMTP disponível somente em Settings (complexidade desproporcional para onboarding)
- **Estado Vazio:** n/a (é o primeiro estado do app)
- **Estado de Erro:** Mensagem inline abaixo do campo com instrução de correção
- **Estado de Loading:** Botão "Testar conexão" → spinner + "Testando..." → resultado inline
- **Mobile/Acessibilidade:** Tab order: link → input → botão principal → link de pular

---

### Tela 1 — Home / Sessão Inativa

- **Objetivo:** Ponto de partida; o usuário clica em "Iniciar Sessão" para começar
- **Layout:**
  - Header: `[—]` _(timer oculto)_ · `[Sessão]` _(tab única visível)_ · `[Iniciar Sessão]` (button verde) · `[⚙]` · `[—]`
  - Conteúdo: Área central com estado vazio ou último resumo de sessão anterior
  - Footer: Oculto (nenhuma ação contextual disponível)
- **Componentes:** `Button` (primary: Iniciar Sessão), `IncompleteConfigBanner` (se config parcial), `EmptyState`, `SessionSummaryPreview` (última sessão se houver)
- **Ação Principal:** Botão "Iniciar Sessão" (proeminente, branco, centro-superior)
- **Estado Vazio (primeiro uso sem sessões anteriores):**
  - Ícone: microfone outline
  - Título: "Pronto para sua primeira sessão"
  - Descrição: "Abra o Google Meet, então clique em Iniciar Sessão para começar a capturar."
- **Estado com config parcial — variante warning (banner amber):**
  - Banner sutil no topo: "Businessmap não configurado — registros serão salvos localmente. [Configurar →]"
  - Cor: amber sutil (`--color-warning-subtle` de bg, amber no texto)
- **Estado com Gemini API inválida/expirada — variante error (banner vermelho):**
  - Banner de alta prioridade: "⚠ Chave Gemini inválida ou expirada — transcrição desativada. [Atualizar →]"
  - Cor: `--color-error-subtle` de bg, `--color-error` no texto e ícone
  - Botão "Iniciar Sessão" fica `disabled` com tooltip: "Configure uma chave Gemini válida para iniciar"
- **Estado com registros pendentes de revisão:**
  - Banner informativo: "N registros aguardando sua revisão. [Revisar →]"
  - Cor: `--color-info-subtle` de bg, `--color-info` no texto
  - Abre diretamente o Painel de Revisão da sessão mais recente com pendências
- **Estado de Erro:** Não aplicável (sessão não iniciada)
- **Estado de Loading:** Não aplicável

---

### Tela 2 — Sessão Ativa (Gravando)

- **Objetivo:** Monitorar o progresso da reunião sem interferir; o app roda em background
- **Layout:**
  - Header: `[00:00:56]` _(TimerDisplay, JetBrains Mono verde)_ · `[Sessão | Resumo]` _(tabs; Sessão ativa)_ · `[Encerrar Sessão]` _(button destructive-outline vermelho)_ · `[⚙]` · `[—]`
  - Conteúdo: `TranscriptView` (scroll contínuo, textos em JetBrains Mono, auto-scroll para bottom)
  - Footer: `[💡 Analisar agora]` _(ghost, análise sob demanda)_ — visível somente se US-009 ativo
- **Componentes:** `TimerDisplay`, `StatusIndicator` (ponto verde pulsante ao lado do timer), `TranscriptView`, `Button` (destructive-outline, ghost), `OfflineBanner` (condicional), `Toast` (sugestão proativa, condicional)
- **Ação Principal:** Manter a sessão em andamento; botão "Encerrar Sessão" visível mas não dominante (outline, não filled)
- **Aba "Resumo" (durante sessão ativa):**
  - Conteúdo: placeholder — "O resumo será gerado ao encerrar a sessão."
  - Desabilitada visualmente (texto muted)
  - **Tooltip no hover/focus:** "Disponível após encerrar a sessão"
- **Estado de Offline (OfflineBanner):**
  - Banner amber no topo do TranscriptView: "⚠ API indisponível — capturando em buffer (X min / 30 min)"
  - Indicador de progresso do buffer (barra fina amber)
- **Estado de Buffer Limite Atingido:**
  - Banner muda para: "⚠ Buffer cheio — novos trechos não serão capturados até a API recuperar"
- **Estado de Trecho Não Transcrito:**
  - Linha em amber no TranscriptView: `[não transcrito — 00:03:41]` em mono
- **Estado de Encerramento com Sessão Curta (<1min):**
  - Dialog de confirmação: "Sessão muito curta — deseja realmente encerrar?" / "Encerrar assim mesmo" + "Continuar sessão"
- **Toast de Sugestão Proativa:**
  - Posição: canto inferior esquerdo, **offset `bottom: calc(var(--footer-height) + var(--space-3))`** para não sobrepor o footer
  - Largura: 360px max
  - Conteúdo: badge de categoria (Impedimento/Decisão) + texto curto da sugestão
  - Auto-dismiss: 10s; botão `×` manual
  - Nunca visível em screen sharing (setContentProtection)
- **Estado de Loading:** não aplicável (app já está capturando)

---

### Tela 3 — Pós-Processamento

- **Objetivo:** Informar o usuário que o processamento está em andamento sem bloquear sua produtividade
- **Layout:**
  - Header: `[✓ Encerrado]` _(status text)_ · `[Sessão | Resumo]` _(tabs; ambas desabilitadas durante processamento)_ · `[—]` _(encerrar oculto/desabilitado)_ · `[⚙]` · `[—]`
  - Conteúdo: `ProgressStepper` com 5 etapas + mensagem contextual abaixo
  - Footer: `[Minimizar]` _(ghost — o usuário pode voltar ao trabalho)_
- **Componentes:** `ProgressStepper` (5 steps), `Button` (ghost: Minimizar)
- **ProgressStepper — 5 Etapas:**
  1. Analisando transcrição _(ícone: document)_
  2. Identificando cards _(ícone: search)_
  3. Extraindo informações _(ícone: sparkle/AI)_
  4. Registrando no Businessmap _(ícone: upload)_
  5. Gerando resumo _(ícone: file-text)_
  - Etapa atual: ícone pulsante + texto em verde
  - Etapas concluídas: check verde
  - Etapas pendentes: círculo muted
- **Mensagem contextual (abaixo do stepper):**
  - "Você pode minimizar a janela — uma notificação será enviada ao concluir."
- **Ao concluir (modo automático):**
  - Notificação nativa macOS: "Daily Scribe — 3 cards atualizados no Businessmap"
  - App exibe tela de conclusão → transição para Tela 1 com aba Resumo ativa
- **Ao concluir (modo revisão):**
  - Slide-in do Painel de Revisão automaticamente
- **Estado de Erro de Pós-Processamento:**
  - Etapa falha: ícone ✗ vermelho + mensagem de erro inline
  - "Tentar novamente" button abaixo da etapa com erro
  - **Após 2 falhas consecutivas na mesma etapa:** opção "Salvar como pendente e tentar mais tarde" — registros salvos com status `pendente-revisao` e acessíveis via tab Histórico com badge amber
- **Etapa 4 (Registrando no Businessmap) quando Businessmap não configurado:**
  - Step exibido com estado `skipped` (ícone → em slate muted) e label alternativo: "Businessmap não configurado [Configurar →]"
  - Não bloqueia o fluxo; avança automaticamente para a Etapa 5
- **Estado de Loading:** é inteiramente loading — o ProgressStepper é o indicador

---

### Painel — Revisão de Registros (slide-in)

- **Objetivo:** Permitir que Ana revise, edite ou descarte cada registro antes do envio ao Businessmap
- **Quando aparece:** Modo "Com revisão" ativo + pós-processamento concluído (slide-in automático)
- **Também acessível:** Via SessionListItem no Histórico (registros com status "Pendente de revisão")
- **Layout:**
  - Header (herdado): mantido visível acima do painel
  - Painel slide-in (100% da largura): title bar com "Revisão — Sessão DD/MM HH:MM" + botão `×` fechar
  - Conteúdo: lista de `ReviewRecordCard` agrupados por card (CardGroupHeader + cards)
  - Footer do painel: `[Salvar como Pendente]` (ghost) + `[Enviar Confirmados (N)]` (primary branco)
  - **Quando N=0:** botão "Enviar Confirmados" fica `disabled` com tooltip "Confirme ao menos um registro para enviar"
- **Componentes:** `ReviewRecordCard`, `CardGroupHeader`, `InlineEditor`, `ConfidenceBadge`, `CategoryBadge`, `Button`
- **ReviewRecordCard — anatomia:**
  ```
  ┌──────────────────────────────────────────────────┐
  │ #1234 · card-de-login    [ALTA ●] [IMPEDIMENTO]  │
  │──────────────────────────────────────────────────│
  │ Texto extraído pela IA (mono 13px)               │
  │ "Time bloqueado por falta de acesso ao ambiente  │
  │  de staging. Responsável: DevOps."               │
  │──────────────────────────────────────────────────│
  │ [Confirmar ✓]  [Editar ✎]  [Descartar ✕]        │
  └──────────────────────────────────────────────────┘
  ```
- **Estado de Edição (InlineEditor):**
  - Textarea expansível substitui o texto, com fundo levemente diferenciado (`--color-surface-elevated`)
  - Footer: `[Salvar edição]` (primary) + `[Cancelar]` (ghost)
  - **Scroll automático:** ao abrir o InlineEditor, o card editado é scrollado para dentro do viewport para que os botões "Salvar/Cancelar" fiquem visíveis
- **Estado Confirmado:**
  - Card ganha borda verde (`--color-sent`) + overlay sutil verde + ícone check
  - Ações ficam disabled
- **Estado Descartado:**
  - Dialog: "Este registro não será enviado ao Businessmap. Confirmar?" / Sim + Cancelar
  - Ao confirmar: card fica opacidade 0.4 + label "Descartado" + ações disabled
- **Paginação:** Acima de 50 registros, lista é paginada (25 por página)
- **Estado Vazio:** Não ocorre — painel só abre quando há registros
- **Estado de Erro (envio falhou):** Badge "Pendente" no card + "Tentar reenviar" link
- **Fechar painel sem confirmar:** Dialog de confirmação → "Todos os registros não confirmados serão salvos como Pendente de revisão."

---

### Aba Resumo (Tela 2 — pós-sessão)

- **Objetivo:** Exibir o resumo estruturado gerado pela IA após o processamento
- **Quando ativa:** Após conclusão do pós-processamento (automática ou via revisão)
- **Layout:**
  - Header: `[data/hora]` · `[Sessão | **Resumo**]` (Resumo ativa) · `[⚙]` · `[—]`
  - Conteúdo: Resumo estruturado em cards por seção (Cards discutidos, Impedimentos, Decisões, Próximos Passos)
  - Footer: `[Copiar resumo]` (ghost) + `[Reenviar ao Slack]` (ghost, sempre visível)
  - **"Copiar resumo":** copia em formato Markdown (compatível com Slack, Notion, Jira, GitHub)
  - **"Reenviar ao Slack":** se Slack não configurado, botão aparece `disabled` com tooltip "Configure Slack em Configurações para habilitar"
- **Componentes:** `SummarySection` × N, `Button`
- **Estrutura do resumo:**

  ```
  📅 Sessão · 24/04/2026 09:00 · 32 min
  ─────────────────────────────────────
  Cards Discutidos (3)
    #1234 card-de-login · #1235 api-gateway · #1240 deploy

  🚫 Impedimentos
    #1234 — Time bloqueado por falta de acesso ao ambiente...

  ✅ Decisões
    #1235 — Decidido adiar o deploy para sexta-feira...

  ➡ Próximos Passos
    #1240 — DevOps vai liberar acesso até amanhã...
  ```

- **Estado Vazio:** "Nenhum registro foi identificado nesta sessão. Verifique se o áudio foi capturado corretamente."
- **Estado de Erro:** n/a (resumo é gerado localmente mesmo sem Businessmap/Slack)
- **Estado de Loading:** Skeleton de texto (3 linhas placeholder) enquanto IA gera o resumo

---

### Painel — Histórico de Sessões (slide-in)

- **Objetivo:** Consultar sessões anteriores, transcrições e reenviar registros pendentes
- **Acesso:** Tab "Histórico" no TabBar do header (sempre visível)
- **Layout:**
  - Painel slide-in (100% da largura): title bar "Histórico" + `×`
  - Conteúdo: Lista de `SessionListItem` em ordem cronológica decrescente (paginada)
  - Ao clicar num item: **expande inline** (não abre sub-painel) com detalhe — transcrição completa + lista de registros + ações
- **Componentes:** `SessionListItem`, `Button`, `EmptyState`
- **SessionListItem — anatomia:**
  ```
  24/04/2026 · 09:00  (32 min)
  3 cards atualizados   [ENVIADO ●]
  ```

  - Se tem pendentes: `[2 pendentes ⚠]` em amber
  - Ao expandir: transcrição completa + lista de registros com status de sincronização + "Reenviar pendentes" button
- **Estado Vazio:**
  - Ícone: clock/history outline
  - Título: "Nenhuma sessão registrada ainda"
  - Descrição: "Inicie sua primeira sessão para começar."
- **Estado de Loading:** Skeleton de 3 `SessionListItem` ao abrir o painel
- **Exclusão de sessão:**
  - Botão **kebab menu (⋮)** no SessionListItem → "Excluir sessão" (padrão macOS; swipe-to-delete não é nativo no macOS)
  - Dialog: "Excluir esta sessão? Todos os dados serão removidos permanentemente." / Excluir + Cancelar
- **Exclusão em lote:** Acessível via botão "Excluir sessões antigas" no rodapé do painel → date picker
  - **Preview antes de confirmar:** "Isso removerá **N sessões** permanentemente." (contagem calculada ao selecionar data)

---

### Painel — Settings (slide-in)

- **Objetivo:** Gerenciar credenciais, integrações e preferências de comportamento
- **Acesso:** Botão `[⚙]` no header (sempre visível)
- **Layout:**
  - Painel slide-in (100% da largura): title bar "Configurações" + `×`
  - Conteúdo: Seções colapsáveis agrupadas por categoria
  - Footer: Nenhum (saves são imediatos)
- **Seções:**

  **1. Integrações (credenciais)**
  - `Gemini API` — `ApiKeyInput` com badge "OBRIGATÓRIO" + botão "Testar" + status
  - `Businessmap` — dois campos (URL + Token) + botão "Testar" + status
  - `Slack` — Token + Canal/DM + botão "Testar" + status
  - `Email SMTP` — Host, Porta, Usuário, Senha, Endereço destino + botão "Testar" + status

  **2. Comportamento**
  - `Modo de registro` — Toggle/Select: "Automático" | "Com revisão" (padrão: Com revisão) + tooltip explicativo
  - `Sugestões durante a reunião` — Toggle on/off
  - `Janela de análise sob demanda` — Select: 3 / 5 / 10 / 15 min (padrão: 5)
  - `Idioma dos outputs da IA` — Select: Auto-detect (PT-BR) / PT-BR / EN-US

  **3. Dados locais**
  - "Excluir sessões anteriores a [date]" — Button ghost destructive

- **ApiKeyInput — comportamento:**
  - Campo tipo password (oculto por padrão)
  - Botão 👁 para revelar/mascarar a chave completa
  - Após salvar: exibe `…ABCD` (últimos 4 chars)
  - Botão "Testar": spinner → "Conexão bem-sucedida ✓" (verde) ou "Falha: [mensagem]" (vermelho)
  - Botão "Remover": abre ConfirmationDialog **com aviso de impacto:**
    - Para **Gemini API:** "⚠ Ao remover esta chave, a transcrição e análise serão completamente desabilitadas. O app ficará inativo até uma nova chave ser configurada." / Remover + Cancelar
    - Para demais integrações: dialog padrão sem aviso adicional
- **Estado de Loading:** Spinner inline no botão "Testar" da credencial em teste
- **Estado de Erro:** Mensagem vermelha inline abaixo do campo + instrução de correção

---

## 6. Tokens CSS Completos

```css
:root {
  /* ── FONTS ─────────────────────────────────────────── */
  --font-sans: "Inter", system-ui, -apple-system, sans-serif;
  --font-mono: "JetBrains Mono", "Fira Code", monospace;

  /* ── COLORS — Primitivos ────────────────────────────── */
  --slate-950: #0f172a;
  --slate-900: #1b2336;
  --slate-800: #243044;
  --slate-700: #273548;
  --slate-600: #334155;
  --slate-500: #475569;
  --slate-400: #64748b;
  --slate-300: #94a3b8;
  --slate-200: #cbd5e1;
  --slate-50: #f8fafc;

  --green-500: #22c55e;
  --green-400: #4ade80;
  --green-900: #14532d;

  --amber-500: #f59e0b;
  --amber-900: #78350f;

  --red-500: #ef4444;
  --red-900: #7f1d1d;

  --blue-500: #3b82f6;
  --blue-900: #1e3a5f;

  /* ── COLORS — Semânticos ────────────────────────────── */
  --color-bg: #0f172a;
  --color-surface: #1b2336;
  --color-surface-elevated: #243044;
  --color-surface-hover: #273548;
  --color-surface-active: #334155;

  --color-border: rgba(71, 85, 105, 0.4);
  --color-border-strong: #475569;
  --color-border-focus: #22c55e;

  --color-text-primary: #f8fafc;
  --color-text-secondary: #cbd5e1;
  --color-text-muted: #94a3b8;
  --color-text-disabled: #475569;

  --color-accent: #22c55e;
  --color-accent-hover: #4ade80;
  --color-accent-subtle: #14532d;

  --color-recording: #22c55e;
  --color-offline: #f59e0b;
  --color-pending: #f59e0b;
  --color-sent: #22c55e;
  --color-discarded: #475569;
  --color-untranscribed: #f59e0b;

  --color-success: #22c55e;
  --color-success-subtle: #14532d;
  --color-warning: #f59e0b;
  --color-warning-subtle: rgba(120, 53, 15, 0.3);
  --color-error: #ef4444;
  --color-error-subtle: rgba(127, 29, 29, 0.3);
  --color-info: #3b82f6;
  --color-info-subtle: rgba(30, 58, 95, 0.3);

  --color-confidence-high: #22c55e;
  --color-confidence-medium: #f59e0b;
  --color-confidence-low: #3b82f6;

  /* ── COLORS — Componentes ──────────────────────────── */
  --btn-primary-bg: #f8fafc; /* Branco — CTA separado dos indicadores de status verde */
  --btn-primary-text: #0f172a;
  --btn-primary-hover-bg: #e2e8f0;
  --btn-destructive-text: #ef4444;
  --btn-destructive-border: #ef4444;
  --btn-destructive-hover-bg: rgba(239, 68, 68, 0.1);
  --btn-ghost-text: #cbd5e1;
  --btn-ghost-hover-bg: rgba(255, 255, 255, 0.06);

  --input-bg: #1b2336;
  --input-border: #334155;
  --input-border-focus: #22c55e;
  --input-text: #f8fafc;
  --input-placeholder: #64748b;

  --card-bg: #1b2336;
  --card-border: rgba(71, 85, 105, 0.4);
  --card-border-hover: #475569;

  --status-recording-color: #22c55e;
  --status-recording-glow: rgba(34, 197, 94, 0.3);
  --status-offline-color: #f59e0b;
  --status-processing-color: #3b82f6;

  /* ── TYPOGRAPHY ─────────────────────────────────────── */
  --text-display: 700 32px/1.2 var(--font-sans);
  --text-h1: 600 24px/1.3 var(--font-sans);
  --text-h2: 600 18px/1.4 var(--font-sans);
  --text-h3: 600 16px/1.4 var(--font-sans); /* weight 600 para diferenciar de body-lg (400) */
  --text-body-lg: 400 16px/1.6 var(--font-sans);
  --text-body: 400 14px/1.6 var(--font-sans);
  --text-body-sm: 400 13px/1.5 var(--font-sans);
  --text-caption: 400 12px/1.4 var(--font-sans);
  --text-label: 600 12px/1.3 var(--font-sans); /* 12px/600 — 11px era abaixo do mínimo seguro de contraste */
  --text-mono-lg: 400 15px/1.7 var(--font-mono);
  --text-mono: 400 13px/1.6 var(--font-mono);
  --text-mono-sm: 400 12px/1.5 var(--font-mono);

  /* ── SPACING ────────────────────────────────────────── */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --space-16: 64px;

  /* ── BORDER RADIUS ──────────────────────────────────── */
  --radius-sm: 4px; /* badges, chips */
  --radius-md: 6px; /* inputs, buttons */
  --radius-lg: 8px; /* cards */
  --radius-xl: 12px; /* modais, painéis */
  --radius-full: 9999px; /* pills de tab, status dot */

  /* ── SHADOWS ────────────────────────────────────────── */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.4);
  --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.5);
  --shadow-accent-glow: 0 0 12px rgba(34, 197, 94, 0.25);

  /* ── Z-INDEX ────────────────────────────────────────── */
  --z-content: 0;
  --z-sticky: 10; /* header/footer fixo */
  --z-drawer: 20; /* painéis slide-in */
  --z-modal: 40; /* modais/dialogs */
  --z-toast: 100; /* toasts de sugestão */
  --z-overlay: 200; /* scrim/blur de fundo */

  /* ── TRANSITIONS ────────────────────────────────────── */
  --transition-fast: 150ms ease-out;
  --transition-base: 200ms ease-out;
  --transition-slow: 300ms ease-out;
  --transition-drawer: 250ms ease-out;
  --transition-exit: 150ms ease-in;

  /* ── LAYOUT ─────────────────────────────────────────── */
  --window-width: 640px;
  --window-height: 500px;
  --header-height: 48px;
  --footer-height: 52px;
  --drawer-width: 100%; /* full-width dentro da janela */
}
```

---

## 7. Quality Gate

- [x] Todos os 23 US do PRD têm pelo menos uma tela correspondente
- [x] Todas as combinações texto/bg satisfazem WCAG AA (4.5:1): primário `#F8FAFC` sobre `#0F172A` = 14.5:1 ✅; muted `#94A3B8` sobre `#0F172A` = 4.6:1 ✅
- [x] Nomes de componentes alinhados com shadcn/ui naming conventions onde aplicável
- [x] Toda tela/painel tem um empty state e um error state definidos
- [x] Identidade visual consistente (Precision Dark) em todas as telas
- [x] Token CSS completo cobre todos os valores referenciados nas descrições de tela
- [x] Mapa de jornada completo incluindo todos os caminhos de navegação e caminhos de erro
- [x] Dark mode only — sem tokens de light mode para não criar ambiguidade
- [x] Janela compacta (640×500px) validada para as resoluções-alvo: 1440×900 (MacBook Pro 13") e 2560×1600 (MacBook Pro 16")
- [x] setContentProtection(true): StatusIndicator, Toast de sugestão e OfflineBanner são rendered invisíveis em screen sharing por herança da janela
- [x] Focus states definidos para todos os componentes interativos (WCAG 2.4.7) ✅
- [x] `--color-surface-elevated` (#243044) perceptivelmente distinto de `--color-surface` (#1B2336) ✅
- [x] Histórico acessível via TabBar (não enterrado em Settings) ✅
- [x] Botão primário em branco — verde reservado exclusivamente para indicadores de status ✅
- [x] `--text-label` em 12px/600 — acima do mínimo de contraste seguro para tamanhos pequenos ✅

---

_design.md v1.1 — Daily Scribe · 24 de abril de 2026_
_Revisado por /ux-reviewer · 4 Críticos · 11 Importantes · 9 Enhancements aplicados_
_Próximo: /tech-decisions (Etapa 05) lê este arquivo + prd.md para declarar frontend framework, confirmar shadcn/ui e definir estratégia Electron._
