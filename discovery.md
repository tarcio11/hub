# Discovery Notes — Daily Scribe (nome provisório)

> Gerado em: 23 de abril de 2026
> Estágio 1 de 5 — Input para o PRD Generator

---

## Problema

Times de desenvolvimento que fazem daily standups discutem problemas, barreiras e ideias em cima de cards do Businessmap (ex-Kanbanize) — mas pela correria do dia a dia, raramente registram essas informações como evidências nos cards. O resultado é a perda de histórico: decisões tomadas, impedimentos encontrados e contexto importante ficam na cabeça das pessoas e nunca chegam à ferramenta de gestão.

## Usuários

Times mistos compostos por desenvolvedores, profissionais de produto e pessoas de negócio que participam juntos de dailies e reuniões, e que gerenciam seu trabalho via Businessmap.

## Pitch

Um app desktop que escuta as reuniões do time e, ao final, documenta automaticamente cada informação relevante no card correto do Businessmap — funcionando como um segundo cérebro que nunca esquece de registrar o que foi dito.

## Diferencial

A integração com IA (Gemini) analisa o contexto da conversa, identifica quais cards foram mencionados e age de forma autônoma — sem que ninguém precise copiar, colar ou lembrar de atualizar o Businessmap. Vai além de uma transcrição simples: o software entende o contexto e toma ações.

---

## Funcionalidades MVP

- **Captura de áudio em nível de sistema** — escuta o áudio da reunião sem aparecer no screen sharing (mesma abordagem do Perssua), compatível com Google Meet
- **Transcrição em tempo real** via Gemini API
- **Análise de contexto** — identifica menções a cards do Businessmap, barreiras, decisões, evidências e ideias
- **Identificação automática de cards mencionados** — associa trechos da conversa ao card correto com base no número ou nome do card, ou na descrição
- **Registro automático de evidências no Businessmap** — via API, adiciona comentários/evidências no card após a reunião
- **Sugestões da IA durante a reunião** — o app pode sugerir algo proativamente ou sob solicitação do usuário
- **Envio de resumo por Slack** — ao final da reunião, envia um resumo estruturado no canal ou DM configurado
- **Envio de resumo por email** — opcionalmente, envia o resumo por email após o encerramento

## Funcionalidades Fora do Escopo (v1)

- Integrações com outras ferramentas de gestão (Jira, Trello, etc.)
- Dashboard web de histórico de reuniões
- Suporte a múltiplos usuários/sincronização entre máquinas
- Notificações mobile

## Fluxo Principal

1. Usuário abre o app desktop antes ou durante a daily
2. Inicia a captura — o app começa a escutar o áudio do sistema (Google Meet rodando em paralelo)
3. Durante a reunião: transcrição acontece em tempo real; IA analisa o contexto continuamente
4. Se solicitado ou quando julgar necessário, o app exibe sugestões discretas na tela
5. Usuário encerra a reunião e fecha/finaliza a sessão no app
6. Em background: IA processa a transcrição completa, identifica cards mencionados, extrai evidências e informações relevantes
7. App registra automaticamente comentários/evidências nos cards correspondentes no Businessmap via API
8. App envia resumo da reunião no Slack (canal ou DM configurado)
9. Opcionalmente, envia resumo por email
10. Sessão pode ser salva localmente (SQLite) para consulta futura

---

## Modelo de Negócio

Ferramenta de uso interno — sem monetização. Desenvolvida para consumo exclusivo do time.

## Gateway de Pagamento

Não se aplica.

## Trial/Free Tier

Não se aplica.

---

## Stack Técnica

### Plataforma

App Desktop — macOS (Apple Silicon e Intel). Windows como possível extensão futura.

### Frontend

Electron + React + TypeScript — permite uma base de código única para Mac/Windows, acesso ao sistema operacional (captura de áudio em nível de sistema), e interface em React com componentes familiares.

### Backend

Node.js integrado ao Electron (processo main) — lida com captura de áudio, chamadas à Gemini API, integração com Businessmap API e Slack API. Sem servidor externo.

### Banco de Dados

SQLite local — tudo armazenado na máquina do usuário. Sem dependência de infraestrutura em nuvem. Registra histórico de sessões, transcrições e ações realizadas.

### Autenticação

Sem sistema de autenticação. A ferramenta é local — instala e usa. Credenciais de APIs externas (Gemini, Businessmap, Slack) configuradas via settings do app.

### Integrações Externas

| Serviço                 | Papel                                                                                         |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| **Google Meet**         | Plataforma de reunião — o app captura o áudio do sistema enquanto o Meet está ativo           |
| **Gemini API (Google)** | Transcrição em tempo real + análise de contexto + identificação de cards + geração de resumos |
| **Businessmap API**     | Registro de comentários/evidências nos cards identificados durante a reunião                  |
| **Slack API**           | Envio do resumo da reunião em canal ou DM configurado pelo usuário                            |
| **SMTP / Email**        | Envio opcional de resumo por email após a reunião                                             |

### Restrições e Preferências Técnicas

- **Captura em nível de sistema** — o app não pode aparecer durante screen sharing (comportamento idêntico ao Perssua: opera no nível do sistema operacional, não é capturado por ferramentas de videoconferência)
- **Dados locais** — por padrão, nenhuma conversa é enviada para armazenamento em nuvem; apenas as chamadas às APIs externas (Gemini) passam pela rede
- **Chaves de API configuráveis** — o usuário configura suas próprias chaves (Gemini, Businessmap, Slack) nas settings do app, mantendo controle total sobre custos e limites
- **Operação em background** — o processamento pós-reunião acontece sem bloqueio da UI

---

## Referências Visuais

- **Perssua.com** — referência principal. Comportamentos-chave a replicar:
  - Captura de áudio em nível de sistema, invisível durante screen sharing
  - Interface discreta (overlay ou janela lateral pequena) que não interfere na reunião
  - Salvar sessões localmente de forma opcional
  - Suporte a chaves de API próprias do usuário
  - App nativo macOS com instalador simples (.dmg)
  - Operação em background após encerramento da sessão

## Concorrentes e Inspirações

| Produto                     | O que adotar                                   | O que diferenciar                                                                       |
| --------------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------- |
| **Perssua.com**             | Captura de sistema, overlay discreto, UX limpa | Foco em documentação/histórico (não em real-time coaching) + integração com Businessmap |
| **Otter.ai / Fireflies.ai** | Transcrição de qualidade, resumo estruturado   | Ação autônoma pós-reunião (registra no card, não apenas transcreve)                     |

## Identidade Visual

- Tom: **Minimalista e profissional** — foco na função, sem distrações
- Paleta: Neutros (preto, cinza, branco) com um accent color sutil
- Sensação: Ferramenta séria de produtividade, não um produto consumer — parece algo que um time técnico usaria com confiança

---

## Observações Adicionais

- O app deve ter uma **tela de settings** onde o usuário configura: chave da Gemini API, token do Businessmap, token do Slack, email SMTP (opcional), e preferências de comportamento (ex: "sugerir durante a reunião automaticamente ou só quando solicitado")
- A identificação de cards pode usar o padrão de numeração do Businessmap (ex: "card 1234" ou o nome do card) — a IA deve ser treinada/instruída via prompt para reconhecer esses padrões
- Considerar um **modo de revisão pré-commit**: antes de registrar no Businessmap, o app mostra ao usuário o que vai ser postado e aguarda confirmação (toggle nas settings: automático vs. com revisão)
- O produto é análogo ao Perssua mas com propósito oposto: Perssua ajuda o _indivíduo_ a se sair melhor em calls; este produto ajuda o _time_ a não perder informações e manter o Businessmap atualizado
