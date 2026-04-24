# Especificação Técnica — Daily Scribe

**Versão:** 1.0
**Status:** Rascunho (Aguarda validação)
**Data:** 2026-04-24
**Input:** prd.md v1.0 com Decisões Técnicas (Etapa 05)
**Rounds de validação:** 0 / 3

---

## 1. Stack Definida

| Camada                  | Tecnologia                                        | Notas                                             |
| ----------------------- | ------------------------------------------------- | ------------------------------------------------- |
| Plataforma              | Electron (desktop macOS)                          | App local, single-user, sem servidor remoto       |
| Banco de dados          | SQLite local via TypeORM + better-sqlite3         | `~/Library/Application Support/DailyScribe/`      |
| Backend (main process)  | Node.js embutido no Electron + TypeScript strict  | Sem framework de DI; serviços compostos no startup |
| Frontend (renderer)     | React 18 + TypeScript strict                      | Compilado pelo electron-vite via Vite (HMR)       |
| IPC Main↔Renderer       | contextBridge + preload script                    | nodeIntegration: false; contextIsolation: true    |
| Estilização             | Tailwind CSS + shadcn/ui (Radix UI)               | Dark mode only; tokens CSS em `:root`             |
| Gerenciamento de estado | Zustand v5 (stores por domínio)                   | —                                                 |
| Formulários             | React Hook Form + Zod                             | Validação em tempo real mode: 'onChange'          |
| IA / Transcrição        | Gemini API via `@google/generative-ai` SDK        | Gemini 1.5 Flash/Pro; streaming obrigatório       |
| Integração Businessmap  | REST API via `node-fetch` ou `axios`              | Autenticação por API token                        |
| Integração Slack        | `@slack/web-api` SDK                              | Bot token; escopo `chat:write`                    |
| Email                   | `nodemailer`                                      | SMTP configurável pelo usuário (Gmail, Outlook…)  |
| Credenciais             | macOS Keychain Services via `node-keytar`         | Única fonte de armazenamento de credenciais       |
| Build dev               | electron-vite                                     | Vite para renderer (HMR); esbuild para main       |
| Build distribuição      | electron-builder                                  | Universal Binary `.dmg` (arm64 + x64)             |
| ORM / Migrations        | TypeORM CLI (`migration:generate` / `run`)        | `synchronize: false` em todos os ambientes        |
| Autenticação de usuário | **Nenhuma** — app local single-user sem login     | Credenciais de APIs externas via Keychain         |

---

## 2. Arquitetura do Sistema

### 2.1 Diagrama de Componentes

```
┌──────────────────────────────────────────────────────────────────┐
│                      Electron App (macOS)                        │
│                                                                  │
│  ┌───────────────────────────────┐                               │
│  │   Renderer Process (React)    │                               │
│  │                               │                               │
│  │  sessionStore / transcriptStore / postProcessingStore         │
│  │  uiStore / recordsStore       │                               │
│  │                               │                               │
│  │  Telas:                       │                               │
│  │  ├── MainSessionView          │                               │
│  │  ├── ReviewPanel              │                               │
│  │  ├── HistoryPanel             │                               │
│  │  ├── SettingsPanel            │                               │
│  │  └── SetupWizard              │                               │
│  └──────────┬────────────────────┘                               │
│             │  contextBridge / preload.ts                        │
│             │  IPC invoke + push events                          │
│  ┌──────────▼────────────────────┐                               │
│  │   Main Process (Node.js)      │                               │
│  │                               │                               │
│  │  SessionService (orquestrador)│                               │
│  │  ├── AudioCaptureService      │                               │
│  │  ├── TranscriptionService     │──────→  Gemini API            │
│  │  ├── AnalysisService          │──────→  Gemini API (batch)    │
│  │  ├── BusinessmapService       │──────→  Businessmap REST API  │
│  │  ├── SlackService             │──────→  Slack API             │
│  │  ├── SmtpService              │──────→  SMTP Server           │
│  │  ├── KeychainService          │──────→  macOS Keychain        │
│  │  └── SettingsService          │                               │
│  │                               │                               │
│  │  SQLite (better-sqlite3)      │                               │
│  │  ~/Library/Application        │                               │
│  │  Support/DailyScribe/db.sqlite│                               │
│  └───────────────────────────────┘                               │
└──────────────────────────────────────────────────────────────────┘
```

### 2.2 Fluxo de Request

**Sessão normal (happy path):**
```
Renderer → IPC invoke `session:start`
         → Main: AudioCaptureService.start()
         → Segmentos de até 5s → TranscriptionService.transcribe(segment)
         → Gemini API (streaming) → texto transcrito
         → Main push `transcription:segment` → Renderer atualiza TranscriptView

Renderer → IPC invoke `session:stop`
         → Main: AudioCaptureService.stop() → SessionService.runPostProcessing()
         → Main push `session:postprocessing-progress` { step, status } (5 etapas)
         → Ao concluir: Main push `session:completed` { mode: 'auto'|'review' }
         → Modo auto: registros enviados ao Businessmap imediatamente
         → Modo review: renderer exibe ReviewPanel
```

**Modo offline (API indisponível > 2 min):**
```
TranscriptionService detecta falha prolongada
→ Main push `session:offline-status` { offline: true, bufferUsedMinutes: N }
→ AudioCaptureService bufferiza segmentos em memória (max 30min)
→ Ao recuperar API: TranscriptionService.flushBuffer() — batch em ordem cronológica
→ Main push `session:offline-status` { offline: false }
```

**Reenvio de pendentes:**
```
Renderer → IPC invoke `history:get` { sessionId }
         → Renderer exibe registros com status 'pending_sync'
         → Renderer → IPC invoke `records:send-confirmed`
         → BusinessmapService verifica idempotência (hash_sha256) antes de cada POST
```

**Eventos IPC (push, main → renderer):**
```
transcription:segment              → novo segmento transcrito
session:offline-status             → mudança online/offline + progresso do buffer
session:postprocessing-progress    → progresso por etapa (5 etapas)
session:completed                  → pós-processamento concluído
notification:send                  → notificação nativa macOS
```

---

## 3. Banco de Dados

### 3.1 ERD (Entity-Relationship Diagram)

```
sessions ──1:N──→ transcription_segments  (session_id)
sessions ──1:N──→ identified_cards        (session_id)
sessions ──1:N──→ records                 (session_id)
identified_cards ──1:N──→ records         (identified_card_id)
app_preferences  [singleton — 1 linha]
```

### 3.2 Schema Completo (DDL SQLite)

> **Convenções:**
> - UUIDs como PKs gerados por `randomUUID()` do Node.js `crypto`
> - Timestamps como `TEXT` no formato ISO 8601 (padrão SQLite sem tipo nativo TIMESTAMPTZ)
> - Hard delete em cascata para todas as tabelas dependentes de `sessions`
> - CHECK constraints para enums — não apenas comentários
> - `synchronize: false` em TypeORM — migrações controladas por CLI

```sql
-- ============================================================
-- SESSIONS
-- Sessão de captura de áudio. Uma sessão = uma reunião monitorada.
-- Criada ao invocar session:start. Finalizada ao invocar session:stop.
-- Apenas uma sessão com status='active' pode existir por vez (RNG-001).
-- ============================================================
CREATE TABLE sessions (
  id                UUID    PRIMARY KEY,              -- randomUUID()
  started_at        TEXT    NOT NULL,                 -- ISO 8601
  ended_at          TEXT,                             -- NULL enquanto ativa
  duration_seconds  INTEGER CHECK (duration_seconds >= 0),
  status            TEXT    NOT NULL
                    CHECK (status IN (
                      'active',
                      'processing',
                      'completed',
                      'failed',
                      'pending_postprocessing'
                    )),
  transcript_full   TEXT,                             -- NULL até pós-processamento
  created_at        TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at        TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Índice: histórico paginado em ordem cronológica decrescente (RF-015)
CREATE INDEX idx_sessions_started_at ON sessions(started_at DESC);

-- ============================================================
-- TRANSCRIPTION_SEGMENTS
-- Segmentos de áudio de até 5s enviados à Gemini API em tempo real.
-- Criados continuamente durante sessão ativa.
-- text = NULL quando status = 'untranscribed'.
-- ============================================================
CREATE TABLE transcription_segments (
  id                  TEXT    PRIMARY KEY,            -- UUID
  session_id          TEXT    NOT NULL
                      REFERENCES sessions(id) ON DELETE CASCADE,
  segment_timestamp   TEXT    NOT NULL,               -- ISO 8601 (início do segmento)
  text                TEXT,                           -- NULL quando untranscribed
  status              TEXT    NOT NULL
                      CHECK (status IN ('transcribed', 'untranscribed')),
  retry_count         INTEGER NOT NULL DEFAULT 0
                      CHECK (retry_count >= 0),
  created_at          TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_transcription_segments_session_id
  ON transcription_segments(session_id);

-- ============================================================
-- IDENTIFIED_CARDS
-- Cards do Businessmap identificados na transcrição da sessão.
-- card_id: NULL quando identificado apenas por nome (sem número).
-- Criados no pós-processamento (AnalysisService.identifyCards).
-- ============================================================
CREATE TABLE identified_cards (
  id          TEXT    PRIMARY KEY,                    -- UUID
  session_id  TEXT    NOT NULL
              REFERENCES sessions(id) ON DELETE CASCADE,
  card_id     TEXT,                                   -- ID numérico no Businessmap; NULL se só por nome
  card_name   TEXT,                                   -- nome mencionado na transcrição
  confidence  TEXT    NOT NULL
              CHECK (confidence IN ('high', 'medium', 'low')),
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_identified_cards_session_id ON identified_cards(session_id);

-- ============================================================
-- RECORDS
-- Evidências extraídas por card e categoria.
-- status='mencao': nunca enviado ao Businessmap (RN-013).
-- hash_sha256: hash(text + card_id + session_id) — idempotência (RF-008).
-- businessmap_comment_id: preenchido após envio com sucesso.
-- ============================================================
CREATE TABLE records (
  id                      TEXT    PRIMARY KEY,        -- UUID
  session_id              TEXT    NOT NULL
                          REFERENCES sessions(id) ON DELETE CASCADE,
  identified_card_id      TEXT    NOT NULL
                          REFERENCES identified_cards(id) ON DELETE CASCADE,
  category                TEXT    NOT NULL
                          CHECK (category IN (
                            'impedimento',
                            'decisao',
                            'evidencia_progresso',
                            'proximo_passo',
                            'mencao'
                          )),
  text                    TEXT    NOT NULL,           -- síntese da IA (máx. 3 parágrafos — RN-014)
  status                  TEXT    NOT NULL
                          CHECK (status IN (
                            'pending',
                            'sent',
                            'discarded',
                            'pending_review',
                            'pending_sync'
                          )),
  hash_sha256             TEXT    NOT NULL UNIQUE,    -- verificação antes de cada envio ao Businessmap
  businessmap_comment_id  TEXT,                       -- NULL até envio bem-sucedido
  created_at              TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at              TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Índices
CREATE INDEX idx_records_session_id         ON records(session_id);
CREATE INDEX idx_records_identified_card_id ON records(identified_card_id);
CREATE INDEX idx_records_status             ON records(status);
-- UNIQUE já cria índice implícito em hash_sha256

-- ============================================================
-- APP_PREFERENCES
-- Preferências de comportamento do app.
-- Tabela singleton: sempre id=1. Usar INSERT OR REPLACE (upsert).
-- Credenciais NUNCA armazenadas aqui — exclusivamente no Keychain (RN-032).
-- ============================================================
CREATE TABLE app_preferences (
  id                        INTEGER PRIMARY KEY DEFAULT 1
                            CHECK (id = 1),           -- singleton
  registration_mode         TEXT    NOT NULL DEFAULT 'review'
                            CHECK (registration_mode IN ('automatic', 'review')),
  proactive_suggestions     INTEGER NOT NULL DEFAULT 1  -- 1=ativado, 0=desativado (BOOLEAN)
                            CHECK (proactive_suggestions IN (0, 1)),
  analysis_window_minutes   INTEGER NOT NULL DEFAULT 5
                            CHECK (analysis_window_minutes IN (3, 5, 10, 15)),
  ai_output_language        TEXT    NOT NULL DEFAULT 'auto'
                            CHECK (ai_output_language IN ('auto', 'pt-BR', 'en-US')),
  updated_at                TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Seed obrigatório: garantir que a linha singleton existe no startup
INSERT OR IGNORE INTO app_preferences (id) VALUES (1);
```

### 3.3 Estratégia de Migrations (TypeORM)

```
src/
  main/
    database/
      data-source.ts          → DataSource config (better-sqlite3, synchronize: false)
      migrations/
        1714000000000-InitialSchema.ts   → CREATE TABLE sessions, transcription_segments,
                                           identified_cards, records, app_preferences + índices
      entities/
        Session.ts
        TranscriptionSegment.ts
        IdentifiedCard.ts
        Record.ts
        AppPreferences.ts
```

**Regra de execução:** As migrations são executadas **automaticamente no startup do main process**, antes da janela principal ser aberta. Se uma migration falhar, o app exibe dialog de erro e aborta a abertura. Nunca usar `synchronize: true`.

```typescript
// src/main/database/data-source.ts
import { DataSource } from 'typeorm';
import path from 'path';
import { app } from 'electron';

const dbPath = path.join(
  app.getPath('appData'),
  'DailyScribe',
  'db.sqlite'
);

export const AppDataSource = new DataSource({
  type: 'better-sqlite3',
  database: dbPath,
  synchronize: false,           // NUNCA true — evita migrações destrutivas silenciosas
  logging: process.env.NODE_ENV === 'development',
  migrations: [__dirname + '/migrations/*.{ts,js}'],
  entities:   [__dirname + '/entities/*.{ts,js}'],
});
```

### 3.4 Ciclo de Vida dos Registros

**`sessions.status`:**
- `active` → sessão em andamento (AudioCaptureService gravando)
- `processing` → sessão encerrada, pós-processamento em execução
- `completed` → pós-processamento concluído com sucesso
- `failed` → pós-processamento falhou irrecuperavelmente
- `pending_postprocessing` → sessão encerrada, Gemini API indisponível no momento do encerramento; reprocessar quando app reabrir

**`records.status`:**
- `pending` → criado no pós-processamento, aguarda decisão ou envio
- `pending_review` → modo revisão ativo; aguarda ação do usuário (confirmar/editar/descartar)
- `pending_sync` → tentativas de envio ao Businessmap falharam; fica no histórico para reenvio manual
- `sent` → enviado com sucesso ao Businessmap (businessmap_comment_id preenchido)
- `discarded` → descartado pelo usuário na tela de revisão; nunca será enviado

**Nota:** Registros com `category = 'mencao'` atingem no máximo `pending_review` ou `discarded` — nunca `sent` (RN-013).

---

## 4. API e Backend (Main Process — IPC)

> **Nota de arquitetura:** O Daily Scribe é um app Electron local sem servidor HTTP. Não há REST API exposta externamente. Toda a comunicação entre o renderer (React) e o main process (Node.js) ocorre via **IPC channels** usando `contextBridge` + `ipcMain.handle()` + `ipcRenderer.invoke()`. Eventos push do main para o renderer usam `webContents.send()`.

### 4.1 Convenções Globais de IPC

- **Invoke (request/response):** `ipcRenderer.invoke(channel, payload)` → `Promise<T>`
- **Push (main → renderer):** `webContents.send(channel, payload)` → sem resposta
- **Erros:** todos os handlers `ipcMain.handle()` fazem `try/catch`; erros retornam `{ error: string, message: string }` ao invés de rejeitar a Promise (evitar crashes no renderer)
- **Payload de erro padrão:** `{ error: 'ERROR_CODE', message: 'Mensagem legível para o usuário' }`

### 4.2 Canais IPC — Sessão

#### `session:start` (invoke — renderer → main)

```
Payload: {} (sem parâmetros)

Validações (antes de iniciar):
  - Verificar que não há sessão com status='active' no SQLite (RNG-001)
  - Verificar que a chave Gemini está no Keychain (RN-003)
  - Verificar permissão de captura de áudio do macOS

Resposta de sucesso:
  { sessionId: string }

Erros:
  { error: 'SESSION_ALREADY_ACTIVE', message: 'Já existe uma sessão ativa.' }
  { error: 'GEMINI_KEY_NOT_CONFIGURED', message: 'Chave Gemini não configurada. Acesse as Settings.' }
  { error: 'AUDIO_PERMISSION_DENIED', message: 'Permissão de áudio não concedida. Vá em Ajustes de Sistema > Privacidade e Segurança > Microfone.' }

Efeitos colaterais:
  - INSERT sessions { status: 'active', started_at: now() }
  - AudioCaptureService.start() → inicia stream de áudio do sistema
  - TranscriptionService.start(sessionId) → inicia pipeline de envio à Gemini API
  - Main push `session:offline-status` { offline: false, bufferUsedMinutes: 0 }
```

#### `session:stop` (invoke — renderer → main)

```
Payload: {} (sem parâmetros)

Validações:
  - Verificar que existe sessão com status='active'

Resposta de sucesso:
  { sessionId: string, duration_seconds: number }

Erros:
  { error: 'NO_ACTIVE_SESSION', message: 'Nenhuma sessão ativa para encerrar.' }
  { error: 'SESSION_TOO_SHORT', message: 'Sessão muito curta. Deseja encerrar assim mesmo?' }
    → Retorna também: { requiresConfirmation: true, duration_seconds: number }
    → Se confirmado: chamar session:stop com { forceStop: true }

Efeitos colaterais:
  - AudioCaptureService.stop()
  - TranscriptionService.stop() → flush de segmentos pendentes
  - UPDATE sessions SET status='processing', ended_at=now(), duration_seconds=N
  - SessionService.runPostProcessing(sessionId) → inicia pipeline assíncrono
  - Main push `session:postprocessing-progress` { step: 1, status: 'current' }

Business rules:
  - RN-004: o áudio capturado NÃO é salvo em disco — apenas a transcrição é persistida
  - RN-005: o pós-processamento ocorre em background sem bloquear a UI
  - RNG-004: sessão só encerra via ação manual — nunca por timeout ou falha de serviço
```

#### `session:postprocessing-progress` (push — main → renderer)

```
Payload:
  {
    step: 1 | 2 | 3 | 4 | 5,
    stepLabel: string,        -- 'Analisando transcrição' | 'Identificando cards' | 'Extraindo informações' | 'Registrando no Businessmap' | 'Gerando resumo'
    status: 'pending' | 'current' | 'done' | 'error',
    error?: string            -- mensagem de erro se status='error'
  }
```

#### `session:completed` (push — main → renderer)

```
Payload:
  {
    sessionId: string,
    mode: 'automatic' | 'review',
    cardsUpdated: number,       -- cards com pelo menos 1 registro 'sent'
    recordsPending: number,     -- registros com status 'pending_sync'
    recordsForReview: number    -- registros com status 'pending_review' (modo revisão)
  }
```

### 4.3 Canais IPC — Transcrição

#### `transcription:segment` (push — main → renderer)

```
Payload:
  {
    segmentId: string,
    text: string | null,      -- null quando status='untranscribed'
    status: 'transcribed' | 'untranscribed',
    timestamp: string         -- ISO 8601
  }

Business rules:
  - Segmentos de até 5s enviados continuamente à Gemini API (RF-004)
  - Backoff exponencial 1s/2s/4s em falhas 5xx; após 3 falhas → status='untranscribed' (US-004a)
  - Trechos 'untranscribed' exibidos em cor diferenciada com texto '[não transcrito]'
  - Sessão continua sem interrupção independentemente de falhas individuais de segmento
```

#### `session:offline-status` (push — main → renderer)

```
Payload:
  {
    offline: boolean,
    bufferUsedMinutes: number,  -- 0 quando online
    bufferLimitReached: boolean -- true quando buffer atingiu 30min
  }

Triggers:
  - API indisponível por mais de 2 minutos → offline: true (US-004b)
  - Queda de rede detectada → offline: true (US-004c)
  - API recupera → offline: false + TranscriptionService.flushBuffer()
  - Buffer atinge 30 minutos → bufferLimitReached: true (RN-008)
```

### 4.4 Canais IPC — Registros (Revisão)

#### `records:list` (invoke)

```
Payload: { sessionId: string }

Resposta:
  {
    records: Array<{
      id: string,
      identifiedCardId: string,
      cardId: string | null,
      cardName: string | null,
      confidence: 'high' | 'medium' | 'low',
      category: 'impedimento' | 'decisao' | 'evidencia_progresso' | 'proximo_passo' | 'mencao',
      text: string,
      status: RecordStatus
    }>
  }
  Ordenados por: identifiedCardId (agrupamento visual no renderer)
```

#### `records:confirm` (invoke)

```
Payload: { recordId: string }
Efeito: UPDATE records SET status='pending', updated_at=now() WHERE id=recordId
  (saindo de 'pending_review' para 'pending' — pronto para envio)
Resposta: { success: true }
```

#### `records:edit` (invoke)

```
Payload: { recordId: string, text: string }
Validações: text.length > 0 && text.length <= 3000
Efeito:
  - UPDATE records SET text=text, updated_at=now()
  - Recalcular hash_sha256 = sha256(newText + cardId + sessionId)
  - UPDATE records SET hash_sha256=newHash
Resposta: { success: true, newHashSha256: string }
```

#### `records:discard` (invoke)

```
Payload: { recordId: string }
Efeito: UPDATE records SET status='discarded', updated_at=now()
Resposta: { success: true }
Business rule: registros descartados ficam no histórico para auditoria (RN-018)
```

#### `records:send-confirmed` (invoke)

```
Payload: { sessionId: string }
Efeito:
  - Busca records WHERE session_id=sessionId AND status='pending'
  - Para cada registro:
    1. Verifica hash_sha256 no SQLite — se já existe com status='sent', pula (idempotência RN-031)
    2. BusinessmapService.postComment(cardId, text, prefixo)
       - Retry 3x com intervalo de 5s em falha 5xx
       - Sucesso: UPDATE status='sent', businessmap_comment_id=ID_retornado
       - Falha após 3 tentativas: UPDATE status='pending_sync'
       - Erro 4xx (token inválido): UPDATE status='pending_sync' + erro imediato ao usuário
  - Emite progresso via push 'records:send-progress' { sent: N, total: M, failed: K }
Resposta: { sent: number, failed: number, pendingSync: number }
```

### 4.5 Canais IPC — Histórico

#### `history:list` (invoke)

```
Payload: { page: number, limit: number }  -- padrão: page=1, limit=20

Resposta:
  {
    sessions: Array<{
      id: string,
      started_at: string,
      ended_at: string | null,
      duration_seconds: number | null,
      status: SessionStatus,
      cardsCount: number,       -- COUNT(DISTINCT identified_card_id)
      sentCount: number,        -- COUNT records WHERE status='sent'
      pendingCount: number      -- COUNT records WHERE status IN ('pending_sync', 'pending_review')
    }>,
    total: number,
    page: number,
    pages: number
  }
  Ordenado: started_at DESC

Business rule: paginação obrigatória (RN-030); não carregar todas as sessões em memória
```

#### `history:get` (invoke)

```
Payload: { sessionId: string }

Resposta:
  {
    session: Session,
    transcriptSegments: TranscriptionSegment[],
    identifiedCards: Array<{
      ...IdentifiedCard,
      records: Record[]
    }>
  }
```

#### `history:delete` (invoke)

```
Payload: { sessionId: string }
Validação: Confirmar que sessão existe
Efeito:
  - DELETE FROM sessions WHERE id=sessionId
  - CASCADE: deleta transcription_segments, identified_cards, records automaticamente
Resposta: { success: true }
Business rules:
  - RN-037: exclusão permanente e irreversível — sem lixeira ou desfazer
  - RN-038: registros 'sent' no Businessmap NÃO são afetados — apenas dados locais removidos
```

#### `history:delete-before` (invoke)

```
Payload: { beforeDate: string }  -- ISO 8601
Resposta: { deletedCount: number }
Efeito: DELETE FROM sessions WHERE started_at < beforeDate (CASCADE)
Business rule: exibir contagem de sessões afetadas antes de confirmar (US-018)
```

### 4.6 Canais IPC — Settings e Keychain

#### `settings:get` (invoke)

```
Payload: {} (sem parâmetros)

Resposta:
  {
    registrationMode: 'automatic' | 'review',
    proactiveSuggestions: boolean,
    analysisWindowMinutes: 3 | 5 | 10 | 15,
    aiOutputLanguage: 'auto' | 'pt-BR' | 'en-US'
  }
  Lido da tabela app_preferences (singleton id=1)
```

#### `settings:save` (invoke)

```
Payload: Partial<AppPreferences> (apenas campos alterados)
Validação: Zod schema — tipos e valores válidos para cada campo
Efeito: UPDATE app_preferences SET ...campos... , updated_at=now() WHERE id=1
Resposta: { success: true }
Business rule: RN-035 — preferências se aplicam a partir da próxima sessão
```

#### `keychain:save` (invoke)

```
Payload:
  {
    service: 'daily-scribe',
    account: 'gemini-api-key' | 'businessmap-token' | 'businessmap-url' |
             'slack-webhook-url' | 'slack-channel' | 'smtp-host' | 'smtp-port' |
             'smtp-user' | 'smtp-password' | 'smtp-to',
    value: string
  }

Validações (antes de salvar):
  - Sanitização via Zod: caracteres permitidos por tipo (URL, API key, email, etc.)
  - Para Gemini: testar conectividade antes de salvar (US-016a)
  - Para Businessmap: testar GET /cards com o token antes de salvar (US-016b)
  - Para Slack: testar `auth.test` com o token antes de salvar (US-016c)

Efeito:
  - keytar.setPassword(service, account, value)
  - Resposta de sucesso: { success: true, maskedValue: '…ABCD' } (últimos 4 chars — RN-034)

Erros:
  { error: 'INVALID_CREDENTIAL', message: 'Chave inválida — teste de conectividade falhou' }
  { error: 'KEYCHAIN_ERROR', message: 'Erro ao acessar o Keychain do macOS' }
```

#### `keychain:get` (invoke)

```
Payload: { account: string }
Resposta: { maskedValue: string | null }  -- apenas últimos 4 chars; null se não configurado
Business rule: NUNCA retornar o valor completo ao renderer (RN-032, RNF-SEC-001)
```

#### `keychain:delete` (invoke)

```
Payload: { account: string }
Efeito: keytar.deletePassword('daily-scribe', account)
Resposta: { success: true }
```

#### `keychain:test` (invoke)

```
Payload: { integration: 'gemini' | 'businessmap' | 'slack' | 'smtp' }
Efeito: Testa conectividade lendo a credencial do Keychain e fazendo uma chamada de teste
Resposta:
  { success: true, message: 'Conectado com sucesso' }
  { success: false, error: string, message: string }
```

### 4.7 Post-Processing Pipeline

O pipeline é executado no main process de forma assíncrona após `session:stop`. Cada etapa emite `session:postprocessing-progress`. `Promise.all` é usado onde há paralelismo.

```
Etapa 1 — Analisando transcrição (Sequencial)
  AnalysisService.consolidateTranscript(sessionId)
  → Lê todos os transcription_segments da sessão
  → Concatena em transcript_full em ordem cronológica
  → UPDATE sessions SET transcript_full = <texto consolidado>

Etapa 2 — Identificando cards (Paralelo por card)
  AnalysisService.identifyCards(transcript_full)
  → Gemini API (batch): prompt estruturado para extrair menções a cards
  → Padrões: "card N", "#N", "cartão N" (case-insensitive — RN-010)
  → Identificação contextual por nome (RN-012)
  → Promise.all: BusinessmapService.lookupCard(cardId|cardName) para cada candidato
  → INSERT identified_cards para cada card identificado com confidence level
  → Cards não encontrados na API: INSERT com confidence='low', card_id=NULL

Etapa 3 — Extraindo informações (Paralelo por card)
  AnalysisService.extractRecords(sessionId)
  → Para cada identified_card: Promise.all de extração por categoria
  → Gemini API: extrair Impedimento / Decisão / Evidência / Próximo Passo / Menção
  → Máximo 3 parágrafos por categoria por card (RN-014)
  → Síntese — nunca transcrição literal
  → Calcular hash_sha256 = sha256(text + cardId + sessionId) para cada registro
  → INSERT records com status conforme modo:
      modo 'review'    → status='pending_review'
      modo 'automatic' → status='pending'

Etapa 4 — Registrando no Businessmap (Paralelo por card — modo automático)
  Se modo='automatic': BusinessmapService.postComments(sessionId)
  Se modo='review':    SKIP — aguarda ação do usuário
  → Para cada card com registros status='pending':
    - Verificar idempotência: SELECT hash_sha256 WHERE status='sent' — pular duplicatas
    - Formatar comentário: "[Daily Scribe — DD/MM/AAAA HH:MM]\n\n**Impedimento:**\n...\n\n**Decisão:**\n..."
    - POST /api/v2/cards/{cardId}/comments
    - Retry 3x com 5s de intervalo em 5xx
    - Sucesso: UPDATE status='sent', businessmap_comment_id=ID
    - Falha: UPDATE status='pending_sync'

Etapa 5 — Gerando resumo (Paralelo com etapa 4)
  AnalysisService.generateSummary(transcript_full, identified_cards)
  → Gemini API: gerar resumo estruturado (idioma conforme ai_output_language)
  → Conteúdo: data/hora, duração, cards discutidos, blockers, decisões, próximos passos

  SlackService.send(summary)    ← se slack configurado no Keychain
  SmtpService.send(summary)     ← se smtp configurado no Keychain
  → Ambos independentes: falha do Slack NÃO bloqueia SMTP e vice-versa (RNF-INT-003)
  → Falha: salvar localmente com status 'pending_slack' / 'pending_email'
```

### 4.8 Política de Rate Limiting por Serviço Externo

| Serviço       | Limite               | Estratégia                                           |
| ------------- | -------------------- | ---------------------------------------------------- |
| Gemini API    | 2 RPM (free tier)    | Fila com delay de 30s entre chamadas de transcrição  |
| Businessmap   | 30 req/min           | Counter com sliding window de 60s                    |
| Slack Webhook | 1 req/s              | Fila com delay de 1s entre chamadas                  |
| SMTP          | N/A (1 email/sessão) | Sem rate limiting necessário                         |

### 4.9 Política Global de Erros de Serviços Externos

| Serviço       | Tipo de Falha                 | Comportamento                                                            |
| ------------- | ----------------------------- | ------------------------------------------------------------------------ |
| Gemini API    | 5xx transitório               | Backoff exp. 1s/2s/4s; após 3 falhas → segmento `[não transcrito]`      |
| Gemini API    | Indisponível >2min            | Modo offline: buffer RAM 30min; batch na recuperação (RN-008)            |
| Businessmap   | 5xx                           | Retry 3x/5s; após esgotar → `records.status = 'pending_sync'`           |
| Businessmap   | 4xx (token inválido/expirado) | Alerta imediato ao usuário + `status = 'pending_sync'`                  |
| Businessmap   | Card arquivado/excluído       | Notificar usuário; não registrar (não salvar como pending)               |
| Slack         | 429 rate limit                | Aguardar `Retry-After` (padrão 60s) + 1 retentativa                     |
| Slack         | Token inválido                | Alerta + resumo salvo localmente como 'pending_slack'                    |
| SMTP          | Qualquer falha                | Notificação imediata ao usuário + salvar como 'pending_email'            |

**Regra global:** nenhum registro é descartado silenciosamente (RNG-006). Toda falha resulta em `status='pending_sync'` e notificação ao usuário.

---

## 5. Frontend (Electron Renderer)

> **Nota:** O Daily Scribe é uma janela Electron `frameless BrowserWindow` (640×500px). Não há URLs ou react-router. A navegação é state-based via `uiStore`. Cada "tela" ou "painel" é um estado do store.

### 5.1 Estrutura de Navegação (State-Based)

```
App (root)
├── SetupWizard              ← exibido se nenhuma chave configurada (RN-039)
│   ├── Step 1: GeminiKeyStep      (obrigatório)
│   ├── Step 2: BusinessmapStep    (opcional)
│   └── Step 3: SlackEmailStep     (opcional)
│
└── MainApp (após wizard ou chave já configurada)
    ├── IncompleteConfigBanner     ← exibido se integrações opcionais faltam (US-019 Cenário 3)
    ├── SessionView                ← tab ativa (padrão)
    │   ├── StatusIndicator        (idle / gravando / processando)
    │   ├── TimerDisplay           (JetBrains Mono)
    │   ├── OfflineBanner          ← exibido quando offline
    │   ├── TranscriptView         (scroll em tempo real)
    │   ├── ProgressStepper        ← exibido durante pós-processamento
    │   ├── [SessionControls]      (Iniciar / Encerrar)
    │   └── OnDemandAnalysis       ← botão + resultado (US-010)
    ├── ReviewPanel                ← aberto após pós-processamento em modo revisão
    │   ├── ReviewRecordCard[]     (agrupados por card identificado)
    │   └── [SendConfirmedButton]
    ├── HistoryPanel               ← tab histórico
    │   ├── SessionListItem[]      (paginado)
    │   └── SessionDetail          ← expansão inline
    └── SettingsPanel              ← tab settings
        ├── ApiKeyInput[]          (Gemini, Businessmap, Slack, SMTP)
        └── PreferencesForm
```

### 5.2 Especificação por View/Painel

#### SetupWizard (US-019)

```
Exibição: somente quando nenhuma chave Gemini está no Keychain (primeiro acesso)
Passos:
  Step 1 — Gemini API (obrigatório)
    - ApiKeyInput com link: "Obter chave em https://aistudio.google.com/apikey"
    - Ao salvar: keychain:save + keychain:test → feedback imediato
    - Só avança se teste bem-sucedido
    - Não pode pular

  Step 2 — Businessmap (opcional)
    - Campos: API Token + URL da instância
    - Ao salvar: validar em conjunto via keychain:test
    - Botão "Pular por agora" → avança sem salvar

  Step 3 — Slack / Email (opcional)
    - Sub-seção Slack: Webhook URL + Canal/DM
    - Sub-seção SMTP: Host, Porta, Usuário, Senha, Endereço destino
    - Botão "Pular por agora" → avança sem salvar

Ao finalizar: transição para MainApp

Estados:
  Loading: spinner inline no botão de salvar + ApiKeyInput desabilitado
  Erro: mensagem de erro inline abaixo do campo + borda vermelha no input
  Sucesso: badge verde "Conectado ✓" ao lado do campo
```

#### SessionView — Tela Principal (US-001, US-002, US-003, US-009, US-010)

```
Estado: controlado por sessionStore.status

Estado IDLE:
  - StatusIndicator: ponto cinza pulsante mínimo
  - Botão "Iniciar Sessão": habilitado (primary)
  - Botão "Encerrar Sessão": desabilitado
  - TranscriptView: vazio com placeholder "A transcrição aparecerá aqui ao iniciar."
  - IncompleteConfigBanner: se integrações opcionais não configuradas

Estado RECORDING:
  - StatusIndicator: ponto verde pulsante (CSS animation pulse)
  - TimerDisplay: contador MM:SS em JetBrains Mono
  - Botão "Iniciar Sessão": desabilitado
  - Botão "Encerrar Sessão": habilitado (destructive)
  - TranscriptView: scroll em tempo real (auto-scroll para o fim a cada novo segmento)
    - Segmentos 'untranscribed': texto "[não transcrito]" em amber/muted
    - Segmentos 'transcribed': texto normal
  - OfflineBanner (se offline): "API indisponível — capturando em buffer | X min / 30 min"
  - OnDemandAnalysis: botão "Pedir análise agora" (US-010)
  - Sugestão proativa (US-009): Toast overlay não-bloqueante (max 1 visível; auto-dismiss 10s)

Estado PROCESSING:
  - ProgressStepper: 5 etapas com estado pending/current/done/error
    1. Analisando transcrição
    2. Identificando cards
    3. Extraindo informações
    4. Registrando no Businessmap
    5. Gerando resumo
  - UI permanece responsiva (não bloqueia o usuário)
  - Botões Iniciar/Encerrar desabilitados

Estado COMPLETED:
  - Toast: "N cards atualizados no Businessmap" (modo automático)
  - Ou: ReviewPanel aberto automaticamente (modo revisão)
  - SessionView retorna ao estado IDLE após toast

Ações:
  "Iniciar Sessão" → IPC invoke 'session:start' → sessionStore.status = 'recording'
  "Encerrar Sessão" → confirmar se duração < 60s → IPC invoke 'session:stop'
  Fechar janela com sessão ativa → Dialog: "Encerrar sessão ou continuar em background?"
    → "Continuar em background": janela fecha, processamento continua, notificação nativa ao concluir
    → "Encerrar sessão": session:stop → aguarda pós-processamento → fecha
```

#### ReviewPanel (US-008)

```
Abertura: automática quando session:completed com mode='review'
           ou manual via histórico (RN-019)

Layout:
  - Cabeçalho: "Revisão — [N] registros para [M] cards"
  - Lista de ReviewRecordCard agrupados por card identificado
    └── Cabeçalho do grupo: ConfidenceBadge (alta/média/baixa) + card number + card name
    └── ReviewRecordCard por registro:
        - Badge de categoria (Impedimento / Decisão / Evidência / Próximo Passo)
        - Texto sintetizado pela IA
        - Botões: "Confirmar" | "Editar" | "Descartar"

  "Editar" → campo de texto editável inline com conteúdo atual
             → Confirmar edição: IPC invoke 'records:edit' → texto atualizado
             → Cancelar: fecha campo sem alterar

  "Descartar" → Dialog: "Este registro não será enviado ao Businessmap. Confirmar?"
              → Confirmar: IPC invoke 'records:discard'
              → Registros descartados: permanecem no histórico com status='discarded' (auditoria)

  "Enviar Confirmados" (bottom):
    → Envia registros com status='pending' via 'records:send-confirmed'
    → Exibe progresso: spinner + "Enviando N/M..."
    → Ao concluir: Toast "N registros enviados ao Businessmap"

Estados:
  Loading: skeleton cards enquanto carrega via 'records:list'
  Empty: "Nenhum registro gerado para esta sessão."
  Paginação: se >50 registros, exibir em páginas de 20 (US-008 edge case)

Fechamento sem confirmar:
  - Registros com status='pending_review' permanecem — acessíveis via histórico (RN-018)
  - Banner na SessionView: "N registros pendentes de revisão" com link para o histórico
```

#### HistoryPanel (US-014, US-015, US-018)

```
Layout:
  - Lista paginada de SessionListItem (20 por página) em ordem decrescente
  - Cada SessionListItem exibe:
    - Data/hora e duração da sessão
    - Badge de status (completed / failed / pending_postprocessing)
    - "N cards atualizados | N pendentes"
  - Clique → expansão inline do SessionDetail

SessionDetail (US-014 Cenário 2):
  - Transcrição completa (ScrollArea)
  - Lista de cards identificados com ConfidenceBadge
  - Registros por card com status de sincronização
  - Ações:
    - "Reenviar pendentes" (se houver registros 'pending_sync') → records:send-confirmed
    - "Excluir sessão" → Dialog de confirmação → history:delete

Estados:
  Loading: skeleton list (paginação assíncrona)
  Empty: "Nenhuma sessão registrada ainda. Inicie sua primeira sessão para começar."
  Erro de escrita SQLite: alerta não-silencioso ao usuário
```

#### SettingsPanel (US-016a, US-016b, US-016c, US-017)

```
Seções:
  1. Credenciais (ApiKeyInput por integração)
     - Gemini API: campo obrigatório + botão "Testar" + link para obter chave
     - Businessmap: API Token + URL (validados em conjunto)
     - Slack: Webhook URL + Canal/DM
     - SMTP: Host, Porta, Usuário, Senha, Endereço destino

  2. Preferências de Comportamento
     - Modo de Registro: Toggle "Automático" / "Com revisão" (tooltip explicativo)
     - Sugestões durante reunião: Toggle on/off
     - Janela de análise sob demanda: Select [3, 5, 10, 15] minutos
     - Idioma dos outputs da IA: Select [Auto-detect, PT-BR, EN-US]

  3. Gerenciamento de dados
     - "Excluir sessões anteriores a:" DatePicker + "Excluir" → history:delete-before

Comportamento de ApiKeyInput:
  - Tipo: password com toggle de visibilidade
  - Após salvar: exibe apenas "…ABCD" (últimos 4 chars — RN-034)
  - Botão "Testar": keychain:test → badge "Conectado ✓" em verde / "Erro: [mensagem]" em vermelho
  - "Remover": keychain:delete com confirmação → serviço desabilitado

Validação (React Hook Form + Zod):
  - mode: 'onChange' — feedback em tempo real
  - Schema por campo: URL, API key (min length + chars), email, number (min/max)
  - Dados sanitizados no renderer; main process valida novamente antes de salvar no Keychain (RNF-SEC-003)
```

### 5.3 Gerenciamento de Estado (Zustand)

```typescript
// sessionStore — estado da sessão atual
{
  status: 'idle' | 'recording' | 'processing' | 'completed',
  sessionId: string | null,
  timerSeconds: number,
  registrationMode: 'automatic' | 'review',
  // Actions
  startSession(sessionId: string): void,
  stopSession(): void,
  setProcessing(): void,
  completeSession(payload: SessionCompletedPayload): void,
}

// transcriptStore — transcrição em tempo real
{
  segments: TranscriptSegment[],    // máx. mantidos em memória: 10.000 (~2h de reunião)
  offline: boolean,
  bufferUsedMinutes: number,
  bufferLimitReached: boolean,
  // Actions
  addSegment(segment: TranscriptSegment): void,
  setOfflineStatus(payload: OfflineStatusPayload): void,
  clear(): void,
}

// postProcessingStore — progresso do pós-processamento
{
  steps: PostProcessingStep[],      // 5 etapas com status
  currentStep: number,
  hasError: boolean,
  // Actions
  updateStep(step: number, status: StepStatus, error?: string): void,
  reset(): void,
}

// uiStore — estado de navegação
{
  activeTab: 'session' | 'history' | 'settings',
  openPanel: null | 'review' | 'wizard',
  // Actions
  setActiveTab(tab: UITab): void,
  openPanel(panel: UIPanel): void,
  closePanel(): void,
}

// recordsStore — registros da sessão atual para revisão
{
  records: Record[],
  loading: boolean,
  sessionId: string | null,
  // Actions
  loadRecords(sessionId: string): Promise<void>,
  confirmRecord(id: string): Promise<void>,
  editRecord(id: string, text: string): Promise<void>,
  discardRecord(id: string): Promise<void>,
  sendConfirmed(): Promise<SendResult>,
}
```

### 5.4 Custom Hooks IPC

```typescript
// Cada hook encapsula ipcRenderer.invoke() e subscribe push events via ipcRenderer.on()

useSession()        // Controla start/stop; atualiza sessionStore; subscreve session:completed
useTranscript()     // Subscreve transcription:segment + session:offline-status; popula transcriptStore
usePostProcessing() // Subscreve session:postprocessing-progress; popula postProcessingStore
useRecords()        // Queries e mutations de registros via recordsStore
useHistory()        // Paginação de sessões via history:list + history:get + history:delete
useSettings()       // Leitura e escrita de preferências e credenciais
```

### 5.5 Estados UI Obrigatórios por Componente

| Componente        | Loading              | Empty                              | Error                           |
| ----------------- | -------------------- | ---------------------------------- | ------------------------------- |
| TranscriptView    | Placeholder text     | "A transcrição aparecerá aqui…"    | Toast de segmento não transcrito|
| ReviewPanel       | Skeleton cards       | "Nenhum registro gerado."          | Toast com mensagem de erro      |
| HistoryPanel      | Skeleton list items  | "Nenhuma sessão registrada ainda." | Toast + botão retry             |
| SessionListItem   | —                    | —                                  | Badge "Falha" no status         |
| SettingsPanel     | Spinner no botão Salvar | —                               | Mensagem inline abaixo do campo |
| ProgressStepper   | —                    | —                                  | Etapa com ícone de erro + msg   |

### 5.6 Notificações e Feedback

| Evento                                           | Mecanismo                     | Comportamento                                          |
| ------------------------------------------------ | ----------------------------- | ------------------------------------------------------ |
| Pós-processamento concluído (janela fechada)     | Notificação nativa macOS      | "Daily Scribe — N cards atualizados" (RNF-USAB-003)   |
| Pós-processamento concluído (janela aberta)      | Toast interno                 | "N cards atualizados no Businessmap"                   |
| Registro enviado com sucesso                     | Toast interno (verde)         | "Registro enviado com sucesso"                         |
| Falha de envio (pending_sync)                    | Toast interno (vermelho)      | "Falha ao enviar. Disponível em Histórico > Reenviar"  |
| Modo offline ativado                             | OfflineBanner (amber)         | Persistente; desaparece ao recuperar conexão           |
| Buffer 30min atingido                            | OfflineBanner + Dialog        | "Limite atingido — novos trechos não serão capturados" |
| Sugestão proativa (Impedimento / Decisão)        | Toast overlay (não-bloqueante)| Auto-dismiss 10s; invisível em screen sharing (RN-022) |

---

## 6. Autenticação e Autorização

### 6.1 Modelo de Autenticação

**Não há autenticação de usuário.** O Daily Scribe é uma ferramenta local, single-user, sem login/signup. Não há contas, sessões de usuário nem tokens de identidade de usuário.

**Justificativa (PRD Seção 13 — Decisões Técnicas):** Ferramenta interna instalada em uma única máquina por usuário. Nenhuma interface web pública, nenhum dado de multi-tenancy, nenhum recurso compartilhado entre instâncias.

### 6.2 Segurança do Processo Electron

| Mecanismo           | Configuração                                          | Justificativa                                           |
| ------------------- | ----------------------------------------------------- | ------------------------------------------------------- |
| `nodeIntegration`   | `false`                                               | Renderer não tem acesso direto às APIs Node.js          |
| `contextIsolation`  | `true`                                                | Isolamento entre scripts do renderer e contexto Electron|
| `contextBridge`     | Única ponte main↔renderer — apenas canais IPC declarados | Superfície de ataque mínima                          |
| `webSecurity`       | `true`                                                | Política CORS padrão do Chromium ativa                  |
| `sandbox`           | Renderer em modo sandbox (padrão Electron 20+)        | Sandbox do SO isolando o processo de renderização       |
| `setContentProtection(true)` | Aplicado em toda BrowserWindow               | Janela invisível em screen sharing — RNF-USAB-001       |

### 6.3 Content Security Policy (CSP)

Aplicada via meta tag no `index.html` do renderer. O renderer NÃO faz requisições HTTP — toda comunicação com APIs externas passa pelo main process via IPC.

```html
<meta http-equiv="Content-Security-Policy"
      content="
        default-src 'self';
        script-src 'self';
        style-src 'self' 'unsafe-inline';
        font-src 'self';
        img-src 'self' data:;
        connect-src 'none';
      ">
```

**`connect-src 'none'`:** impede qualquer tentativa de comunicação externa diretamente do renderer. Toda comunicação com APIs externas (Gemini, Businessmap, Slack, SMTP) passa exclusivamente pelo main process (RNF-SEC-002).

### 6.4 Gerenciamento de Credenciais (Keychain)

Todas as credenciais externas são armazenadas **exclusivamente** no macOS Keychain Services via `node-keytar`. Nenhuma credencial é armazenada em SQLite, `localStorage`, arquivos `.env` ou qualquer outro mecanismo de texto plano (RNF-SEC-001, RN-032).

| Credencial               | Keychain service | Keychain account        |
| ------------------------ | ---------------- | ----------------------- |
| Gemini API Key           | `daily-scribe`   | `gemini-api-key`        |
| Businessmap API Token    | `daily-scribe`   | `businessmap-token`     |
| Businessmap URL          | `daily-scribe`   | `businessmap-url`       |
| Slack Webhook URL        | `daily-scribe`   | `slack-webhook-url`     |
| Slack Canal/DM           | `daily-scribe`   | `slack-channel`         |
| SMTP Host                | `daily-scribe`   | `smtp-host`             |
| SMTP Porta               | `daily-scribe`   | `smtp-port`             |
| SMTP Usuário             | `daily-scribe`   | `smtp-user`             |
| SMTP Senha               | `daily-scribe`   | `smtp-password`         |
| SMTP Destino             | `daily-scribe`   | `smtp-to`               |

**UI de credenciais:** após salvar, apenas os últimos 4 caracteres são exibidos (`…ABCD`). Campo tipo password com toggle de visibilidade. O valor completo NUNCA é retornado ao renderer.

### 6.5 Dados em Repouso

| Dado                         | Armazenamento                              | Proteção                                       |
| ---------------------------- | ------------------------------------------ | ---------------------------------------------- |
| Transcrições e registros     | SQLite em `~/Library/Application Support/DailyScribe/` | Permissões do sistema de arquivos macOS (acesso restrito ao usuário) |
| Credenciais de API           | macOS Keychain                             | Criptografia nativa do macOS; acesso requer autorização do usuário |
| Preferências do app          | SQLite (tabela `app_preferences`)          | Sem credenciais — apenas configurações de comportamento |

**Nota v1:** SQLCipher (criptografia do SQLite) não implementado na v1. O conteúdo das transcrições é sensível mas está sob proteção padrão de permissões do macOS e não é transmitido para fora dos domínios configurados.

### 6.6 Sanitização de Inputs

Todos os campos de entrada do SettingsPanel e do SetupWizard são validados com schemas Zod **antes** de qualquer persistência (RNF-SEC-003):

```typescript
const settingsSchemas = {
  geminiApiKey:     z.string().min(20).regex(/^[A-Za-z0-9_\-]+$/),
  businessmapToken: z.string().min(10),
  businessmapUrl:   z.string().url(),
  slackWebhookUrl:  z.string().url(),
  slackChannel:     z.string().regex(/^[#@][a-z0-9_\-]+$/),
  smtpHost:         z.string().min(1).max(253),
  smtpPort:         z.number().int().min(1).max(65535),
  smtpUser:         z.string().email(),
  smtpPassword:     z.string().min(1),
  smtpTo:           z.string().email(),
};
```

Validação client-side no renderer + validação redundante no main process antes de escrever no Keychain. Nenhum dado inválido chega ao Keychain nem às APIs externas.

---

## 7. Integrações Externas

### 7.1 Gemini API (Google)

**Credenciais (Keychain):**
```
daily-scribe / gemini-api-key   → backend only (main process); NUNCA enviado ao renderer
```

**SDK:** `@google/generative-ai` — SDK oficial Google

**Casos de uso no Daily Scribe:**

| Caso de uso           | Modo de chamada  | Modelo recomendado  |
| --------------------- | ---------------- | ------------------- |
| Transcrição em tempo real | Streaming (5s chunks) | Gemini 1.5 Flash |
| Identificação de cards    | Batch (pós-proc) | Gemini 1.5 Flash |
| Extração de categorias    | Batch (pós-proc) | Gemini 1.5 Pro  |
| Geração de resumo         | Batch (pós-proc) | Gemini 1.5 Flash |
| Análise sob demanda       | Batch (on demand)| Gemini 1.5 Flash |

**Fluxo — Transcrição em Tempo Real:**
```
1. AudioCaptureService captura segmento de até 5s de áudio do sistema
2. TranscriptionService.transcribe(audioBuffer)
3. Gemini API: chamada de transcrição com streaming
4. Texto chega em chunks → concatenado e emitido via IPC push 'transcription:segment'
5. INSERT transcription_segments { status: 'transcribed', text: texto }
6. Em falha 5xx: retry backoff 1s/2s/4s
7. Após 3 falhas: INSERT { status: 'untranscribed', text: null, retry_count: 3 }
```

**Fluxo — Pós-Processamento (Batch):**
```
1. AnalysisService.analyzeTranscript(transcript_full)
   → Prompt: extrair menções a cards (padrões: "card N", "#N", "cartão N")
   → Prompt: identificar categorias por card (Impedimento, Decisão, Evidência, Próximo Passo, Menção)
   → Prompt: gerar síntese por categoria (máx. 3 parágrafos — RN-014)
2. Promise.all para múltiplos cards (paralelismo — RNF-PERF-002)
3. AnalysisService.generateSummary(transcript_full)
   → Prompt: gerar resumo estruturado no idioma configurado
```

**Tratamento de erros:**

| Erro                    | Comportamento                                                                  |
| ----------------------- | ------------------------------------------------------------------------------ |
| 5xx transitório         | Backoff exp. 1s/2s/4s; após 3 falhas → segmento `[não transcrito]`            |
| Indisponível >2 minutos | Modo offline: buffer RAM 30min (RN-008); batch na recuperação                 |
| Rate limit (429)        | Aguardar `Retry-After`; fila com delay de 30s (free tier: 2 RPM)              |
| Timeout (>15s)          | Tratar como 5xx; entrar em retry com backoff                                   |
| API offline no encerramento | Salvar sessão com `status='pending_postprocessing'`; reprocessar no startup |

**Dados que NÃO trafegam:**
- ✗ Credenciais de outras APIs (Businessmap, Slack)
- ✓ Apenas: segmentos de áudio transcrito (texto da reunião)

### 7.2 Businessmap API

**Credenciais (Keychain):**
```
daily-scribe / businessmap-token   → API token do Businessmap
daily-scribe / businessmap-url     → URL da instância (ex: https://time.businessmap.io)
```

**Autenticação:** Header `apikey: <token>` em todas as chamadas

**Endpoints utilizados:**

```
GET  {businessmap-url}/api/v2/cards/{cardId}
  → Lookup de card por ID numérico
  → Resposta: { id, title, status, ... }
  → 404: card não encontrado ou arquivado

GET  {businessmap-url}/api/v2/cards?title={name}&limit=10
  → Lookup de card por nome (identificação contextual — RN-012)
  → Resposta: array de cards correspondentes (usados para determinar confidence)

POST {businessmap-url}/api/v2/cards/{cardId}/comments
  Authorization: apikey <token>
  Body: { text: "[Daily Scribe — DD/MM/AAAA HH:MM]\n\n**Impedimento:**\n..." }
  → Resposta: { id: string, ... }   — id salvo em records.businessmap_comment_id
```

**Fluxo de registro de comentário:**
```
1. Verificar idempotência: SELECT FROM records WHERE hash_sha256=hash AND status='sent'
   → Se encontrado: pular (RN-031)
2. BusinessmapService.postComment(cardId, formattedText)
3. POST /api/v2/cards/{cardId}/comments
4. Sucesso (201): UPDATE records SET status='sent', businessmap_comment_id=ID
5. Falha 5xx: retry 3x com 5s intervalo
6. Falha após 3 tentativas: UPDATE records SET status='pending_sync'
7. Falha 4xx (token inválido): UPDATE status='pending_sync' + alerta imediato ao usuário
8. 404 (card arquivado): NÃO registrar; notificar usuário; não salvar como pending
```

**Formato do comentário no Businessmap:**
```
[Daily Scribe — 24/04/2026 09:15]

**Impedimento:**
O card está bloqueado por falta de acesso ao ambiente de staging. O time de infra
foi acionado na daily mas não há previsão de resolução ainda.

**Decisão:**
Decidido adiar a entrega do card para a próxima sprint enquanto o bloqueio persiste.

**Próximo Passo:**
Lucas vai acompanhar diretamente com o time de infra até sexta-feira.
```

**Categorias omitidas do comentário:** se uma categoria não foi identificada para o card na sessão, a seção correspondente é simplesmente omitida — sem placeholder vazio.

**Tratamento de erros:**

| Erro                   | Comportamento                                                   |
| ---------------------- | --------------------------------------------------------------- |
| 5xx                    | Retry 3x / 5s; após esgotar → `pending_sync`                   |
| 4xx (token)            | Alerta ao usuário + `pending_sync` + interromper demais envios  |
| 404 (card arquivado)   | Notificar + não registrar + não salvar como pending             |
| Rate limit (30 req/min)| Counter sliding window 60s; aguardar antes de próxima chamada  |
| API indisponível       | `pending_sync` para todos os registros da sessão               |

**Dados que NÃO trafegam:**
- ✓ Apenas: ID do card, texto sintetizado pela IA, prefixo de data/hora
- ✗ Credenciais de Gemini, Slack, SMTP
- ✗ Transcrição literal (apenas síntese)

### 7.3 Slack API

**Credenciais (Keychain):**
```
daily-scribe / slack-webhook-url   → Webhook URL do canal de destino
daily-scribe / slack-channel       → Nome do canal ou DM (ex: #daily-reports)
```

**SDK:** `@slack/web-api` — SDK oficial Slack

**Escopo obrigatório:** `chat:write`

**Fluxo de envio do resumo:**
```
1. AnalysisService.generateSummary() → texto do resumo gerado
2. SlackService.send(summary)
3. Webhook URL → POST com payload Slack Block Kit
4. Sucesso: confirmação de envio exibida na UI
5. Falha (token/webhook inválido): alerta + salvar como 'pending_slack'
6. Rate limit (429): aguardar Retry-After (padrão 60s) + 1 retentativa única
7. Canal arquivado / bot removido: notificar com mensagem específica
```

**Estrutura do payload (Slack Block Kit):**
```json
{
  "blocks": [
    {
      "type": "header",
      "text": { "type": "plain_text", "text": "Daily Scribe — Reunião 24/04/2026 09:00" }
    },
    {
      "type": "section",
      "text": { "type": "mrkdwn", "text": "*Duração:* 25 minutos | *Cards discutidos:* 4" }
    },
    { "type": "divider" },
    {
      "type": "section",
      "text": { "type": "mrkdwn", "text": "*Card #1234 — Card de Login*\n• *Impedimento:* ...\n• *Decisão:* ..." }
    }
  ]
}
```

**Não configurado (Slack):** envio ignorado silenciosamente; resumo salvo localmente; nenhum erro ou aviso (RN-026).

**Independência de módulos:** falha no Slack NÃO bloqueia o registro no Businessmap nem o salvamento local da sessão (RNF-INT-003).

**Dados que NÃO trafegam:**
- ✗ Chaves de API de outras integrações
- ✓ Apenas: resumo estruturado gerado pela IA

### 7.4 SMTP / Email

**Credenciais (Keychain):**
```
daily-scribe / smtp-host       → Servidor SMTP (ex: smtp.gmail.com)
daily-scribe / smtp-port       → Porta (ex: 587)
daily-scribe / smtp-user       → Usuário de autenticação
daily-scribe / smtp-password   → Senha de autenticação
daily-scribe / smtp-to         → Endereço(s) de destino
```

**Biblioteca:** `nodemailer`

**Fluxo de envio:**
```
1. SmtpService.send(summary)
2. nodemailer.createTransport({ host, port, auth: { user, pass } })
3. transporter.sendMail({
     from: smtp-user,
     to: smtp-to,
     subject: "Daily Scribe — Reunião DD/MM/AAAA HH:MM",  -- RN-027
     text: summaryText,
     html: summaryHtml    -- versão HTML idêntica ao conteúdo Slack
   })
4. Sucesso: confirmação de envio exibida na UI
5. Falha SMTP (auth, host, etc.): alerta com mensagem de erro específica + salvar como 'pending_email'
```

**Não configurado (SMTP):** envio ignorado silenciosamente; nenhum erro ou aviso (RN-026).

**Conteúdo:** idêntico ao resumo enviado ao Slack (RN-027).

**Dados que NÃO trafegam:**
- ✗ Chaves de API de outras integrações
- ✓ Apenas: resumo estruturado gerado pela IA

---

## 8. Requisitos Não-Funcionais (Implementação)

| RNF                  | ID         | Implementação técnica                                                                                                                                         |
| -------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Armazenamento de credenciais | RNF-SEC-001 | `node-keytar` → macOS Keychain; NUNCA SQLite, arquivos `.env`, `localStorage` ou variáveis globais no main process; `keychain:get` retorna apenas os últimos 4 chars ao renderer |
| Zero telemetria      | RNF-SEC-002 | CSP com `connect-src 'none'` no renderer; nenhum SDK de analytics, crash reporting ou heartbeat; inspeção de tráfego verificável via Little Snitch / Charles Proxy |
| Sanitização de inputs| RNF-SEC-003 | Zod schemas por campo no renderer (modo 'onChange'); validação redundante no main process antes de escrever no Keychain; inputs contendo shell chars rejeitados antes de qualquer chamada de sistema |
| Latência de transcrição ≤3s | RNF-PERF-001 | Segmentos de até 5s; streaming Gemini API; taxa de amostragem de áudio otimizada (16kHz mono); envio imediato do segmento sem buffer adicional; fila de rate limit transparente (30s entre requests em free tier) |
| Pós-processamento ≤3min/hora | RNF-PERF-002 | `Promise.all` por card identificado nas etapas 2 e 3; chamadas paralelas à Gemini API; paginação de análise por blocos para transcrições >1h; otimização de prompts para minimizar tokens |
| Cold start ≤5s       | RNF-PERF-003 | Sem framework de DI no main process; serviços instanciados lazy (apenas no primeiro uso); migration run no startup mas assíncrona antes da janela abrir; electron-vite com tree-shaking agressivo |
| Invisibilidade screen sharing | RNF-USAB-001 | `win.setContentProtection(true)` em toda BrowserWindow (`NSWindow.sharingType = .none`); inclui janela principal e overlay de sugestões; testado em macOS 13, 14 e 15 |
| Footprint visual mínimo | RNF-USAB-002 | Overlay de sugestão proativa: `maxWidth: 400px`; posição configurável via drag; `zIndex` definido no design system para não sobrepor outras janelas inteiras; não cobre >15% da tela |
| Operação em background | RNF-USAB-003 | `app.dock.hide()` / `app.setActivationPolicy('accessory')` mantém app rodando sem janela visível; `Notification` API do Electron para notificação nativa; pós-processamento em `BrowserWindow` hidden se janela principal fechada |
| Resiliência Gemini   | RNF-INT-001 | Backoff exp. 1s/2s/4s para falhas transitórias; modo offline com buffer RAM 30min (`AudioBuffer[]` em memória, max ~80-300MB); transcrição em batch na recuperação; nenhum conteúdo perdido silenciosamente |
| Resiliência Businessmap | RNF-INT-002 | Retry 3x/5s; `records.status = 'pending_sync'` ao esgotar tentativas; verificação de idempotência via `hash_sha256` único; reenvio manual disponível no histórico |
| Independência Slack  | RNF-INT-003 | SlackService e SmtpService chamados de forma independente após etapa 5; `Promise.allSettled` (não `Promise.all`) — falha de um não cancela o outro; Businessmap registrado antes do Slack/Email |
| Apple Silicon nativo | RNF-COMPAT-001 | `electron-builder` com `mac.arch: ['arm64', 'x64']` → Universal Binary; teste de instalação em hardware arm64 sem Rosetta; dependências nativas (better-sqlite3, node-keytar) compiladas para arm64 |
| Intel macOS 13+      | RNF-COMPAT-002 | Universal Binary inclui x64; latência de transcrição dentro do limite de RNF-PERF-001 validada em Intel Core i5; teste em hardware físico Intel rodando macOS 13+ |

---

## 9. Estratégia de Testes

### Testes Unitários (funções puras de business logic)

- `TranscriptionService.buildBackoffDelay(attempt: 0|1|2): number` → deve retornar 1000, 2000, 4000ms
- `AnalysisService.extractCardPatterns(text: string): CardMention[]` → padrões "card N", "#N", "cartão N" (case-insensitive — RN-010)
- `BusinessmapService.calculateIdempotencyHash(text, cardId, sessionId): string` → SHA-256 determinístico
- `BusinessmapService.formatComment(records: Record[], sessionDate: Date): string` → prefixo "[Daily Scribe — DD/MM/AAAA HH:MM]", seções presentes, "mencao" omitida
- `AudioCaptureService.isBufferLimitReached(bufferMinutes: number): boolean` → limite em 30min
- Zod schemas de settings → validar aceite/rejeição de inputs válidos e inválidos por tipo

### Testes de Integração (main process com SQLite in-memory)

- **Ciclo de vida de sessão:** `session:start` → INSERT sessions(active) → `session:stop` → UPDATE(processing) → postProcessing → UPDATE(completed)
- **Idempotência de registros:** enviar o mesmo registro duas vezes → Businessmap API chamada apenas uma vez; `hash_sha256` impede duplicata
- **Modo offline:** mock Gemini API retornando 503 por 2min → buffer ativado → mock API recuperando → buffer transcrito em batch em ordem cronológica
- **Retry Businessmap:** mock 3× 5xx → `status='pending_sync'`; mock 2× 5xx + 1× sucesso → `status='sent'`
- **Tela de revisão:** session com mode='review' → registros com `status='pending_review'`; confirmar → `pending`; descartar → `discarded`; enviar confirmados → `sent`
- **Exclusão de sessão:** `history:delete` → CASCADE deleta segments, identified_cards, records; registros 'sent' no Businessmap não são afetados

### Testes E2E (Electron + Spectron ou Playwright com webdriver)

1. **Primeiro acesso:** Abrir app sem Keychain → Wizard exibido → configurar Gemini API → avançar → saltar Businessmap → saltar Slack/Email → tela principal com banner de integrações opcionais faltando
2. **Sessão completa (modo revisão):** Iniciar sessão → simular áudio → encerrar → pós-processamento → ReviewPanel com registros → confirmar 2, descartar 1 → enviar → "2 registros enviados"
3. **Sessão completa (modo automático):** Iniciar sessão → encerrar → pós-processamento → notificação nativa "N cards atualizados" sem ReviewPanel
4. **Reenvio de pendentes:** Forçar falha do Businessmap no pós-processamento → registros `pending_sync` no histórico → "Reenviar pendentes" → mock API recuperando → `sent`
5. **Modo offline:** Iniciar sessão → desconectar rede → OfflineBanner aparece → reconectar → buffer transcrito → pós-processamento concluído normalmente
6. **Exclusão de sessão:** Histórico com sessão → "Excluir" → Dialog de confirmação → confirmar → sessão removida do histórico
7. **Screen sharing:** Ativar `setContentProtection` → confirmar que janela não aparece em captura de tela do sistema

---

## 10. Critérios de Aceitação Técnica

### Módulo: Captura

```
US-001 (Iniciar Captura)
→ CAt-01: IPC 'session:start' com Gemini configurado retorna { sessionId } e sessions.status='active'
→ CAt-02: IPC 'session:start' sem chave Gemini retorna { error: 'GEMINI_KEY_NOT_CONFIGURED' }
→ CAt-03: IPC 'session:start' sem permissão de áudio macOS retorna { error: 'AUDIO_PERMISSION_DENIED' }
→ CAt-04: IPC 'session:start' com sessão já ativa retorna { error: 'SESSION_ALREADY_ACTIVE' }
→ CAt-05: StatusIndicator muda para 'recording' com ponto verde pulsante após início bem-sucedido
→ CAt-06: TimerDisplay inicia contagem após 'session:start' bem-sucedido

US-002 (Encerrar Sessão)
→ CAt-07: IPC 'session:stop' com sessão ativa retorna { sessionId, duration_seconds } e sessions.status='processing'
→ CAt-08: IPC 'session:stop' com duração < 60s retorna { requiresConfirmation: true }
→ CAt-09: IPC 'session:stop' com { forceStop: true } encerra mesmo com duração < 60s
→ CAt-10: ProgressStepper exibido com 5 etapas após session:stop
→ CAt-11: Fechar janela com sessão ativa exibe dialog com opções "Continuar em background" / "Encerrar sessão"
```

### Módulo: Transcrição

```
US-003 (Transcrição em Tempo Real)
→ CAt-12: Push 'transcription:segment' recebido em ≤3s após envio do segmento à Gemini API (p90)
→ CAt-13: TranscriptView atualiza com auto-scroll para o último segmento
→ CAt-14: Indicador "processando…" exibido durante latência alta da Gemini API

US-004a (Retentativa com Backoff)
→ CAt-15: Mock Gemini 5xx → push 'transcription:segment' com status='untranscribed' após 3 falhas (7s total: 1+2+4)
→ CAt-16: Segmento untranscribed exibido em cor diferenciada com texto "[não transcrito]"
→ CAt-17: Captura de áudio continua sem interrupção durante falhas individuais de segmento

US-004b (Modo Offline)
→ CAt-18: Push 'session:offline-status' { offline: true } após >2min sem resposta da Gemini API
→ CAt-19: OfflineBanner exibido com progresso "X min / 30 min" do buffer
→ CAt-20: Push 'session:offline-status' { bufferLimitReached: true } ao atingir 30min de buffer
→ CAt-21: Buffer transcrito em batch em ordem cronológica após recuperação da API

US-004c (Queda de Rede)
→ CAt-22: Queda de rede (mock) ativa 'session:offline-status' { offline: true } imediatamente
→ CAt-23: Reconexão de rede → buffer transcrito e 'session:offline-status' { offline: false }
```

### Módulo: Análise

```
US-005 (Identificação de Cards)
→ CAt-24: Transcrição com "card 1234" → identified_cards INSERT com card_id='1234', confidence='high'
→ CAt-25: Transcrição com "#1234" → mesmo comportamento que CAt-24
→ CAt-26: Transcrição com "cartão 1234" → mesmo comportamento (case-insensitive — RN-010)
→ CAt-27: Transcrição com "o card de login" → identified_cards INSERT com confidence='medium' (correspondência única)
→ CAt-28: Card não encontrado na Businessmap API → INSERT com card_id=NULL, texto marcado "Card não identificado — revisar manualmente"
→ CAt-29: Mesmo card mencionado 3x na transcrição → 1 único identified_card INSERT (consolidado)

US-006 (Extração de Informações)
→ CAt-30: Transcrição com blocker → records INSERT com category='impedimento', text é síntese (não transcrição literal)
→ CAt-31: records.text ≤ 3 parágrafos por categoria por card (RN-014)
→ CAt-32: Menção sem ação → records INSERT com category='mencao', status nunca atinge 'sent'
→ CAt-33: Contexto ambíguo → records INSERT com status='pending_review' e marcado para revisão
```

### Módulo: Registro

```
US-007 (Registro Automático)
→ CAt-34: Modo automático → BusinessmapService.postComment chamado após pós-processamento sem ação do usuário
→ CAt-35: Comentário no Businessmap inclui prefixo "[Daily Scribe — DD/MM/AAAA HH:MM]" (RN-015)
→ CAt-36: Comentário consolida todas as categorias do card em um único comentário por sessão (RF-008)
→ CAt-37: Mock Businessmap 5xx 3x → records.status='pending_sync'; nenhum registro descartado silenciosamente
→ CAt-38: Mock Businessmap 4xx (token inválido) → alerta ao usuário + records.status='pending_sync'

US-008 (Modo de Revisão)
→ CAt-39: Modo revisão → ReviewPanel exibido após pós-processamento com registros agrupados por card
→ CAt-40: "Editar" → campo inline editável; confirmar edição → records.text atualizado; hash_sha256 recalculado
→ CAt-41: "Descartar" → dialog de confirmação → records.status='discarded'; registro visível no histórico
→ CAt-42: "Enviar Confirmados" → apenas registros com status='pending' enviados ao Businessmap
→ CAt-43: Fechar ReviewPanel sem confirmar → registros permanecem como 'pending_review' no histórico
```

### Módulo: Sugestões

```
US-009 (Sugestões Proativas)
→ CAt-44: IA classifica segmento como 'impedimento' ou 'decisao' → Toast overlay exibido (não-bloqueante)
→ CAt-45: Toast auto-dismiss após 10 segundos; botão "X" dispensa imediatamente
→ CAt-46: Máximo 1 sugestão visível por vez; fila com máximo 5 (RN-021)
→ CAt-47: Sugestões não exibidas quando setContentProtection ativo durante screen sharing (RN-022)
→ CAt-48: Categorias 'evidencia_progresso', 'proximo_passo', 'mencao' NÃO disparam sugestão (RN-022b)

US-010 (Análise Sob Demanda)
→ CAt-49: "Pedir análise agora" com sessão ativa → AnalysisService analisa últimos N minutos (conforme config)
→ CAt-50: "Pedir análise agora" com Gemini indisponível → mensagem de erro específica; captura não interrompida
```

### Módulo: Notificações

```
US-011 (Resumo por Slack)
→ CAt-51: Slack configurado → SlackService.send chamado após pós-processamento; confirmação exibida na UI
→ CAt-52: Token Slack inválido → alerta específico + resumo salvo como 'pending_slack'
→ CAt-53: Slack não configurado → envio ignorado silenciosamente; sem erro ou aviso (RN-026)

US-012 (Resumo por Email)
→ CAt-54: SMTP configurado → SmtpService.send chamado; assunto "Daily Scribe — Reunião DD/MM/AAAA HH:MM"
→ CAt-55: SMTP não configurado → ignorado silenciosamente; sem erro ou aviso (RN-026)
```

### Módulo: Sessões

```
US-013 (Salvar Sessão)
→ CAt-56: Pós-processamento concluído → sessão automaticamente disponível no HistoryPanel
→ CAt-57: Falha de escrita SQLite → alerta não-silencioso ao usuário

US-014 (Histórico)
→ CAt-58: HistoryPanel lista sessões em ordem decrescente; paginação ativa com >20 sessões
→ CAt-59: Clique em sessão → SessionDetail com transcrição completa, cards e status de registros
→ CAt-60: Histórico vazio → empty state com texto explicativo

US-015 (Reenviar Pendentes)
→ CAt-61: Sessão com 'pending_sync' → botão "Reenviar pendentes" disponível
→ CAt-62: Reenvio com Businessmap disponível → records.status atualizado para 'sent' nos bem-sucedidos
→ CAt-63: Idempotência: reenviar registro já 'sent' → chamada à Businessmap API NÃO realizada (hash check)

US-018 (Excluir Sessão)
→ CAt-64: "Excluir" → dialog de confirmação com texto da sessão → confirmar → sessão removida do SQLite
→ CAt-65: "Excluir sessões anteriores a [data]" → contagem de sessões afetadas exibida antes de confirmar
→ CAt-66: Registros 'sent' no Businessmap NÃO são afetados pela exclusão local (RN-038)
```

### Módulo: Settings

```
US-016a (Configurar Gemini)
→ CAt-67: Salvar chave Gemini válida → teste de conectividade bem-sucedido → keytar.setPassword chamado → campo exibe "…ABCD"
→ CAt-68: Salvar chave Gemini inválida → mensagem de erro; keytar.setPassword NÃO chamado

US-016b (Configurar Businessmap)
→ CAt-69: Token + URL válidos → GET /cards retorna 200 → salvo no Keychain
→ CAt-70: Token inválido → alerta específico; nada salvo

US-016c (Configurar Slack/SMTP)
→ CAt-71: Webhook URL Slack válida → auth.test retorna ok → salvo no Keychain
→ CAt-72: Configurações SMTP salvas → SmtpService.verify() retorna ok → confirmação exibida

US-017 (Preferências)
→ CAt-73: Alterar modo de registro → app_preferences atualizado imediatamente → próxima sessão usa novo modo
→ CAt-74: Alterações de preferência NÃO afetam sessão em andamento (RN-035)

US-019 (Wizard Primeiro Acesso)
→ CAt-75: Abrir app sem Keychain → SetupWizard exibido; MainApp NÃO exibido
→ CAt-76: Pular Businessmap e Slack/Email → wizard conclui; MainApp exibido com IncompleteConfigBanner
→ CAt-77: Reabrir app com Gemini configurada → wizard NÃO exibido; banner de integrações opcionais exibido (RN-039)
```

---

## 11. Glossário Técnico

| Termo                       | Definição nesta implementação                                                                                                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Main process**            | Processo Node.js do Electron que tem acesso ao sistema operacional, ao SQLite, ao Keychain e faz as chamadas às APIs externas. Hospeda todos os serviços do backend.             |
| **Renderer process**        | Processo Chromium do Electron que renderiza a interface React. Isolado do sistema operacional; comunica-se com o main process exclusivamente via IPC.                            |
| **IPC channel**             | Canal de comunicação entre main e renderer via `contextBridge`. Invocações (invoke/handle) para request/response; push events (`webContents.send`) para atualizações em tempo real. |
| **contextBridge**           | API do Electron que expõe seletivamente funções do preload script para o renderer, sem expor objetos Node.js diretamente (requer `contextIsolation: true`).                     |
| **Post-processing pipeline**| Cadeia de async/await executada no main process após `session:stop`. Cinco etapas: consolidar transcrição, identificar cards, extrair registros, registrar no Businessmap, gerar resumo. |
| **Modo offline**            | Estado do `TranscriptionService` quando a Gemini API está indisponível por >2 minutos. Áudio bufferizado em memória RAM (max 30min); transcrito em batch ao recuperar.          |
| **hash_sha256**             | SHA-256 calculado como `sha256(record.text + identified_card.card_id + session.id)`. Chave de idempotência: garante que o mesmo registro nunca seja enviado duas vezes ao Businessmap. |
| **Keychain service/account**| Identificadores usados pelo `node-keytar` para armazenar credenciais: `service = 'daily-scribe'`; `account` identifica a credencial específica (ex: `'gemini-api-key'`).       |
| **Universal Binary**        | Executável macOS com código nativo para arm64 (Apple Silicon) e x86_64 (Intel) em um único arquivo `.dmg`. Gerado pelo `electron-builder` com `mac.arch: ['arm64', 'x64']`.    |
| **setContentProtection**    | `BrowserWindow.setContentProtection(true)` do Electron. Aplica `NSWindow.sharingType = .none` no macOS, tornando a janela invisível em capturas de tela e screen sharing.      |
| **SessionService**          | Serviço orquestrador do main process. Coordena `AudioCaptureService`, `TranscriptionService`, `AnalysisService`, `BusinessmapService`, `SlackService`, `SmtpService` e emite eventos IPC de progresso. |
| **Zustand store**           | Unidade de estado global do renderer. Stores por domínio: `sessionStore`, `transcriptStore`, `postProcessingStore`, `uiStore`, `recordsStore`.                                  |
| **Registration mode**       | Preferência configurável em `app_preferences.registration_mode`. `'review'` (padrão): usuário revisa antes de enviar. `'automatic'`: envio sem intervenção após pós-processamento. |
| **ProgressStepper**         | Componente React que exibe o progresso das 5 etapas do pós-processamento. Recebe atualizações via push event `session:postprocessing-progress`. Estados por etapa: pending / current / done / error. |
| **pending_sync**            | Status de registro que falhou no envio ao Businessmap após todas as tentativas. Disponível no histórico para reenvio manual via `records:send-confirmed`.                       |
| **Confidence (card)**       | Nível de certeza na identificação de um card: `high` (número exato), `medium` (nome com correspondência única), `low` (nome com múltiplos candidatos ou correspondência parcial). |

---

## 12. Rastreabilidade US → Spec

| User Story                                       | Tabela(s) SQLite                          | IPC Channel(s)                                         | View/Painel                                | Serviço(s) Main                                         |
| ------------------------------------------------ | ----------------------------------------- | ------------------------------------------------------ | ------------------------------------------ | ------------------------------------------------------- |
| US-001 — Iniciar Captura                         | `sessions`                                | `session:start`, `session:offline-status`              | SessionView (estado RECORDING)             | AudioCaptureService, TranscriptionService, SessionService|
| US-002 — Encerrar Sessão                         | `sessions`, `records`                     | `session:stop`, `session:postprocessing-progress`, `session:completed` | SessionView (PROCESSING→COMPLETED) | SessionService, AnalysisService             |
| US-003 — Transcrição em Tempo Real               | `transcription_segments`                  | `transcription:segment`                                | TranscriptView                             | TranscriptionService                                    |
| US-004a — Retentativa com Backoff                | `transcription_segments`                  | `transcription:segment` (status=untranscribed)         | TranscriptView (segmento cinza)            | TranscriptionService (backoff 1s/2s/4s)                 |
| US-004b — Modo Offline com Buffer                | `sessions` (status=pending_postprocessing)| `session:offline-status`                               | OfflineBanner                              | TranscriptionService, AudioCaptureService               |
| US-004c — Resiliência a Queda de Rede            | —                                         | `session:offline-status`                               | OfflineBanner                              | TranscriptionService (detector de rede)                 |
| US-005 — Identificação de Cards                  | `identified_cards`                        | (interno ao pipeline)                                  | ReviewPanel (ConfidenceBadge)              | AnalysisService, BusinessmapService (lookup)            |
| US-006 — Extração de Informações                 | `records`                                 | `session:completed`                                    | ReviewPanel (ReviewRecordCard)             | AnalysisService                                         |
| US-007 — Registro Automático                     | `records` (status→sent)                   | `records:send-confirmed`, `session:completed`          | SessionView (toast de conclusão)           | BusinessmapService                                      |
| US-008 — Revisar Antes de Enviar                 | `records` (pending_review→sent/discarded) | `records:list`, `records:confirm`, `records:edit`, `records:discard`, `records:send-confirmed` | ReviewPanel | BusinessmapService |
| US-009 — Sugestões Proativas                     | —                                         | `transcription:segment` (classificação em tempo real)  | Toast overlay (não-bloqueante)             | AnalysisService (streaming classification)              |
| US-010 — Análise Sob Demanda                     | —                                         | (invoke dedicado — `analysis:on-demand`)               | OnDemandAnalysis (SessionView)             | AnalysisService                                         |
| US-011 — Resumo por Slack                        | —                                         | `session:completed`                                    | Toast de confirmação                       | SlackService                                            |
| US-012 — Resumo por Email                        | —                                         | `session:completed`                                    | Toast de confirmação                       | SmtpService                                             |
| US-013 — Salvar Sessão                           | `sessions`, todos os dependentes           | (interno ao pipeline)                                  | HistoryPanel (novo item)                   | SessionService                                          |
| US-014 — Consultar Histórico                     | `sessions`, `transcription_segments`, `identified_cards`, `records` | `history:list`, `history:get` | HistoryPanel, SessionDetail | — (leitura SQLite)                    |
| US-015 — Reenviar Pendentes                      | `records` (pending_sync→sent)             | `records:send-confirmed` (via histórico)               | SessionDetail (botão "Reenviar pendentes") | BusinessmapService (com idempotência)                   |
| US-016a — Configurar Gemini API                  | —                                         | `keychain:save`, `keychain:test`                       | SettingsPanel (ApiKeyInput Gemini)         | KeychainService                                         |
| US-016b — Configurar Businessmap                 | —                                         | `keychain:save`, `keychain:test`                       | SettingsPanel (ApiKeyInput Businessmap)    | KeychainService, BusinessmapService                     |
| US-016c — Configurar Slack/SMTP                  | —                                         | `keychain:save`, `keychain:test`                       | SettingsPanel (ApiKeyInput Slack/SMTP)     | KeychainService, SlackService, SmtpService              |
| US-017 — Preferências de Comportamento           | `app_preferences`                         | `settings:get`, `settings:save`                        | SettingsPanel (PreferencesForm)            | SettingsService                                         |
| US-018 — Excluir Sessão                          | `sessions` (CASCADE)                      | `history:delete`, `history:delete-before`              | SessionDetail (botão "Excluir"), SettingsPanel | — (DELETE SQLite)                                  |
| US-019 — Wizard Primeiro Acesso                  | —                                         | `keychain:get`, `keychain:save`, `keychain:test`, `settings:get` | SetupWizard (3 passos) | KeychainService, SettingsService             |

**Verificação de integridade:**
- Todos os 23 US mapeados para ≥1 IPC channel ou serviço: ✅
- Todos os 17 RFs cobertos por ≥1 US na tabela acima: ✅
- Todos os módulos do PRD representados em views/painéis: ✅
- Nenhuma US sem correspondência técnica: ✅
