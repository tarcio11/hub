# Stories e Requisitos — Daily Scribe

> Gerado em: 23 de abril de 2026
> Etapa 02 de 05 — Stories e Requisitos
> Baseado em: `discovery.md` (23 de abril de 2026)
> Status: Aprovado

---

## Índice

1. [Personas](#personas)
2. [User Stories](#user-stories)
3. [Regras de Negócio Globais](#regras-de-negócio-globais)
4. [Requisitos Funcionais](#requisitos-funcionais)
5. [Requisitos Não Funcionais](#requisitos-não-funcionais)
6. [Matriz de Rastreabilidade](#matriz-de-rastreabilidade)
7. [Glossário Preliminar](#glossário-preliminar)

---

## Personas

### Persona: Lucas Ferreira — Desenvolvedor Sênior

**Contexto:** Participa de dailies diárias com o time, discute cards do Businessmap, raramente consegue atualizar os cards durante ou após as calls.
**Objetivo principal:** Que o histórico das dailies chegue automaticamente ao Businessmap sem esforço manual.
**Dor central:** Informações valiosas — blockers encontrados, decisões tomadas, soluções discutidas — ficam apenas na memória das pessoas e nunca chegam ao card.
**Frequência de uso esperada:** Diário
**Nível técnico:** Avançado
**Dispositivo primário:** Desktop (macOS)

---

### Persona: Ana Costa — Product Manager

**Contexto:** Coordena as dailies do time e precisa saber, ao final do dia, o que foi decidido em cada card e quais impedimentos foram levantados.
**Objetivo principal:** Ter o Businessmap atualizado após cada reunião sem precisar cobrar o time por isso.
**Dor central:** Depende da memória e boa vontade dos devs para ter o Businessmap refletindo a realidade — e raramente funciona.
**Frequência de uso esperada:** Diário
**Nível técnico:** Intermediário
**Dispositivo primário:** Desktop (macOS)

---

### Persona: Carlos Mendes — Business Analyst

**Contexto:** Participa de algumas meetings estratégicas e de revisão, mas nem sempre acessa o Businessmap diretamente. Depende de resumos para acompanhar o andamento do time.
**Objetivo principal:** Receber um resumo claro e organizado do que foi discutido e decidido em cada reunião.
**Dor central:** Quando não participa de uma reunião, não tem como saber o que foi decidido a menos que alguém o notifique proativamente.
**Frequência de uso esperada:** Semanal
**Nível técnico:** Iniciante
**Dispositivo primário:** Desktop (macOS)

---

## User Stories

> **Nota sobre estimativas de complexidade:** As estimativas (P, M, G) são rough estimates para orientação inicial e devem ser refinadas pelo time em planning antes do desenvolvimento. Não devem ser tratadas como compromissos de prazo.

### Módulo: Captura de Áudio

---

## US-001 — Iniciar Captura de Áudio do Sistema

**Persona:** Lucas Ferreira
**Módulo:** Captura
**Prioridade:** Must Have
**Complexidade:** M — 3-5 dias
**Dependências:** Nenhuma

### Narrativa

Como Lucas, eu quero iniciar a captura de áudio do sistema com um clique para que o app comece a registrar o que é dito na reunião sem que eu precise configurar nada manualmente a cada vez.

### Critérios de Aceite

**Cenário 1 — Happy Path**

- Dado que o app está aberto e o Google Meet está ativo no sistema
- Quando Lucas clica em "Iniciar Sessão"
- Então o app começa a capturar o áudio do sistema em tempo real
- E o indicador de captura ativa é exibido na interface (status "Gravando")
- E um timer de duração da sessão começa a contar

**Cenário 2 — Permissão de Áudio Não Concedida**

- Dado que o macOS não concedeu permissão de acesso ao áudio do sistema ao app
- Quando Lucas clica em "Iniciar Sessão"
- Então o app exibe uma mensagem explicando como conceder a permissão em Ajustes de Sistema > Privacidade e Segurança > Microfone
- E a captura não é iniciada até que a permissão seja concedida
- E o botão "Iniciar Sessão" permanece disponível para nova tentativa após concessão

**Cenário 3 — Chave Gemini Não Configurada**

- Dado que a chave da Gemini API não foi configurada nas settings
- Quando Lucas tenta iniciar uma sessão
- Então o app exibe um aviso informando que a chave Gemini é obrigatória
- E exibe link direto para a tela de Settings

### Regras de Negócio

- **RN-001:** _(ver RNF-USAB-001 — fonte de verdade sobre invisibilidade durante screen sharing)_
- **RN-003:** A captura não pode ser iniciada sem que a chave da Gemini API esteja configurada.

### Edge Cases Críticos

- Comportamento quando nenhum áudio está sendo produzido (silêncio prolongado): manter captura ativa sem erro ou timeout
- Comportamento quando o Google Meet é fechado durante a captura: manter captura ativa sem encerrar a sessão automaticamente
- Comportamento quando o macOS exige reconfirmação de permissão mid-session: não interromper captura em andamento

### Requisitos Relacionados

RF-001, RF-002

---

## US-002 — Encerrar Sessão de Captura

**Persona:** Lucas Ferreira
**Módulo:** Captura
**Prioridade:** Must Have
**Complexidade:** P — ≤2 dias
**Dependências:** US-001

### Narrativa

Como Lucas, eu quero encerrar manualmente a sessão de captura quando a reunião termina para que o app inicie o processamento pós-reunião e registre as informações nos cards corretos.

### Critérios de Aceite

**Cenário 1 — Happy Path**

- Dado que uma sessão de captura está ativa
- Quando Lucas clica em "Encerrar Sessão"
- Então a captura de áudio para imediatamente
- E o app exibe o status "Processando…" com indicador de progresso por etapa: "Analisando transcrição → Identificando cards → Extraindo informações → Registrando no Businessmap → Gerando resumo"
- E a UI permanece responsiva durante o processamento (não bloqueia o usuário)

**Cenário 2 — Encerramento com Dados Mínimos**

- Dado que a sessão tem menos de 1 minuto de captura
- Quando Lucas clica em "Encerrar Sessão"
- Então o app exibe um aviso: "Sessão muito curta — deseja realmente encerrar?"
- E oferece as opções "Encerrar assim mesmo" ou "Continuar sessão"

**Cenário 3 — Falha no Início do Pós-Processamento**

- Dado que a sessão foi encerrada mas a Gemini API está indisponível
- Quando o app tenta iniciar o pós-processamento
- Então o app salva a transcrição bruta localmente com status "Aguardando processamento"
- E exibe notificação: "API indisponível — o processamento será retomado assim que a conexão for restabelecida"
- E oferece a opção "Tentar novamente agora"

### Regras de Negócio

- **RN-004:** Ao encerrar a sessão, o áudio capturado não é salvo em disco — apenas a transcrição gerada pela Gemini é persistida localmente.
- **RN-005:** O pós-processamento acontece em background sem bloquear a UI.

### Edge Cases Críticos

- Comportamento quando o usuário fecha o app sem clicar em "Encerrar Sessão": perguntar se deseja encerrar a sessão ou continuar em background
- Comportamento quando o sistema entra em sleep durante a sessão ativa: pausar captura e notificar o usuário ao retornar
- Comportamento quando o pós-processamento está em andamento e o usuário fecha a janela: continuar em background e emitir notificação do sistema ao concluir

### Requisitos Relacionados

RF-001, RF-002, RF-007

---

### Módulo: Transcrição

---

## US-003 — Visualizar Transcrição em Tempo Real

**Persona:** Lucas Ferreira
**Módulo:** Transcrição
**Prioridade:** Should Have
**Complexidade:** M — 3-5 dias
**Dependências:** US-001

### Narrativa

Como Lucas, eu quero visualizar a transcrição em tempo real durante a reunião para que eu possa verificar se o app está captando corretamente o que está sendo dito.

### Critérios de Aceite

**Cenário 1 — Happy Path**

- Dado que uma sessão de captura está ativa e o áudio do sistema está sendo recebido
- Quando uma fala é detectada
- Então a transcrição do segmento de áudio aparece na interface em até 3 segundos após o envio do segmento à Gemini API (o app envia segmentos de até 5s de áudio continuamente durante a captura)
- E o texto é exibido em scroll contínuo, sempre exibindo o trecho mais recente na parte inferior

**Cenário 2 — Latência Alta da Gemini API**

- Dado que a Gemini API está respondendo com latência acima do normal
- Quando o áudio é enviado para transcrição
- Então a interface exibe um indicador visual "processando…" enquanto aguarda a resposta
- E o texto aparece assim que chega, sem perda de conteúdo

**Cenário 3 — Falha Temporária da Gemini API**

- Dado que a Gemini API retorna erro em uma chamada
- Quando o app tenta transcrever um trecho
- Então o app retenta automaticamente até 3 vezes com backoff exponencial (1s, 2s, 4s)
- E se todas as tentativas falharem, o trecho é marcado como "[não transcrito]" na interface em cor diferenciada
- E a captura de áudio continua sem interrupção

### Regras de Negócio

- **RN-006:** A transcrição exibida em tempo real é um rascunho — pode ser refinada no pós-processamento.
- **RN-007:** Trechos marcados como "[não transcrito]" são incluídos na sessão salva localmente para retentativa no pós-processamento.

### Edge Cases Críticos

- Comportamento quando múltiplas pessoas falam simultaneamente: transcrever o melhor possível sem travar a interface
- Comportamento quando o áudio tem muito ruído de fundo: transcrever com melhor esforço, sem bloquear
- Comportamento quando a reunião dura mais de 2 horas: manter scroll fluido e não acumular memória excessiva

### Requisitos Relacionados

RF-004, RF-005

---

## US-004a — Retentativa Automática de Transcrição com Backoff

**Persona:** Lucas Ferreira
**Módulo:** Transcrição
**Prioridade:** Must Have
**Complexidade:** P — ≤2 dias
**Dependências:** US-001

### Narrativa

Como Lucas, eu quero que o app retente automaticamente a transcrição quando a Gemini API retorna erro para que trechos individuais não sejam perdidos por falhas transitórias de serviço.

### Critérios de Aceite

**Cenário 1 — Falha Temporária (API retorna 5xx)**

- Dado que a sessão está ativa e a Gemini API retorna erro 5xx em um segmento
- Quando o app detecta a falha
- Então o app retenta a transcrição com backoff exponencial: 1ª tentativa após 1s, 2ª após 2s, 3ª após 4s
- E se todas as 3 tentativas falharem, o trecho é marcado como "[não transcrito]" em cor diferenciada na interface
- E a captura de áudio continua sem interrupção

**Cenário 2 — Recuperação antes de Esgotar Tentativas**

- Dado que a Gemini API retornou 5xx e o app está na fila de retentativas
- Quando a API recupera antes de esgotar as tentativas
- Então o trecho é transcrito normalmente e exibido na interface
- E nenhuma marcação de erro é exibida

### Regras de Negócio

- **RN-009:** O áudio em buffer não é salvo em disco permanentemente — é transcrito e então descartado da memória.

### Edge Cases Críticos

- Comportamento quando a retentativa pós-reconexão também falha: manter o trecho como "[não transcrito]" na sessão salva

### Requisitos Relacionados

RF-004, RF-005

---

## US-004b — Modo Offline com Buffer de Áudio

**Persona:** Lucas Ferreira
**Módulo:** Transcrição
**Prioridade:** Must Have
**Complexidade:** M — 3-5 dias
**Dependências:** US-001

### Narrativa

Como Lucas, eu quero que o app entre em modo offline e continue capturando áudio quando a Gemini API fica indisponível por mais de 2 minutos para que o conteúdo da reunião não seja perdido durante uma interrupção prolongada.

### Critérios de Aceite

**Cenário 1 — Detecção de Indisponibilidade Prolongada**

- Dado que a Gemini API está sem resposta por mais de 2 minutos
- Quando o app detecta a indisponibilidade prolongada
- Então o app exibe um aviso visível na interface: "API indisponível — capturando em modo offline"
- E continua coletando áudio em buffer em memória (limite: 30 minutos — ~80–300 MB de RAM dependendo da taxa de amostragem)

**Cenário 2 — Retorno da API**

- Dado que o app está em modo offline com áudio em buffer
- Quando a API recupera
- Então o buffer completo é transcrito em batch em ordem cronológica
- E o indicador de modo offline desaparece após o processamento do buffer

**Cenário 3 — Limite de Buffer Atingido**

- Dado que o app está em modo offline e o buffer atingiu 30 minutos de áudio
- Quando o limite é detectado
- Então o app exibe aviso: "Limite de buffer atingido — novos trechos não serão capturados até a API recuperar"
- E para de bufferizar novos segmentos sem encerrar a sessão

### Regras de Negócio

- **RN-008:** O buffer de áudio offline tem limite de 30 minutos (estimativa de impacto em RAM: ~80–300 MB dependendo da taxa de amostragem). Se excedido, o app exibe aviso e para de bufferizar novos segmentos sem encerrar a sessão.

### Edge Cases Críticos

- Comportamento quando o limite de 30 minutos do buffer é atingido: exibir aviso claro sem encerrar a sessão silenciosamente

### Requisitos Relacionados

RF-003, RF-004

---

## US-004c — Resiliência a Queda de Rede

**Persona:** Lucas Ferreira
**Módulo:** Transcrição
**Prioridade:** Must Have
**Complexidade:** P — ≤2 dias
**Dependências:** US-004b

### Narrativa

Como Lucas, eu quero que o app detecte automaticamente quedas de rede e entre em modo offline sem encerrar a sessão para que a reunião continue sendo capturada mesmo com instabilidade de conexão.

### Critérios de Aceite

**Cenário 1 — Queda de Rede Detectada**

- Dado que uma sessão está ativa e a conexão de rede cai
- Quando o app detecta a queda
- Então o app entra em modo offline automaticamente sem encerrar a sessão
- E mantém captura de áudio em buffer em memória (comportamento idêntico ao US-004b)
- E exibe indicador: "Sem conexão — capturando em buffer"

**Cenário 2 — Retorno de Conectividade**

- Dado que o app está em modo offline por queda de rede
- Quando a conectividade é restabelecida
- Então o app retoma a transcrição do ponto onde parou, processando o buffer em ordem cronológica
- E o indicador de modo offline desaparece

### Regras de Negócio

- **RN-008:** _(ver US-004b — as regras de buffer se aplicam igualmente a quedas de rede)_

### Requisitos Relacionados

RF-003, RF-004

---

### Módulo: Análise de Contexto e Identificação de Cards

---

## US-005 — Identificação Automática de Cards por Número

**Persona:** Lucas Ferreira
**Módulo:** Análise
**Prioridade:** Must Have
**Complexidade:** M — 3-5 dias
**Dependências:** US-003

### Narrativa

Como Lucas, eu quero que o app identifique automaticamente menções a cards do Businessmap pelo número (ex: "card 1234", "#1234") durante a análise da transcrição para que as informações sejam associadas ao card correto sem que eu precise indicar manualmente.

### Critérios de Aceite

**Cenário 1 — Happy Path**

- Dado que a transcrição contém a expressão "card 1234" ou "#1234"
- Quando a IA analisa o trecho no pós-processamento
- Então o card de número 1234 é identificado e associado ao trecho da conversa
- E a identificação é marcada visualmente na tela de revisão (badge com o número do card)

**Cenário 2 — Menção por Nome sem Número**

- Dado que a transcrição menciona o card pelo nome (ex: "o card de login") sem número
- Quando a IA analisa o trecho e encontra correspondência no Businessmap
- Então o card é identificado e associado ao trecho
- E o nível de confiança da identificação é indicado: **alta** = identificado por número exato, **média** = identificado por nome com correspondência única no Businessmap, **baixa** = identificado por nome com múltiplos candidatos ou correspondência parcial

**Cenário 3 — Card Não Encontrado no Businessmap**

- Dado que a transcrição menciona um número ou nome de card
- Quando a IA consulta o Businessmap e não encontra correspondência
- Então o trecho é marcado como "Card não identificado — revisar manualmente"
- E o usuário é notificado ao final do pós-processamento com a lista de trechos não associados

### Regras de Negócio

- **RN-010:** A identificação por número é case-insensitive e tolera variações: "card 1234", "Card #1234", "cartão 1234", "#1234".
- **RN-011:** Um mesmo trecho pode ser associado a mais de um card se múltiplos forem mencionados no mesmo contexto.
- **RN-012:** A identificação por nome usa raciocínio contextual da IA (não pesquisa exata de string).

### Edge Cases Críticos

- Comportamento quando o mesmo card é mencionado múltiplas vezes: consolidar todas as menções em um único conjunto de registros para aquele card
- Comportamento quando a API do Businessmap está indisponível durante a análise: marcar card como "a verificar" e retentar no final do pós-processamento
- Comportamento quando há ambiguidade (ex: "card de login" pode ser múltiplos cards): listar candidatos e pedir confirmação do usuário na tela de revisão

### Requisitos Relacionados

RF-006, RF-007

---

## US-006 — Extração de Informações Relevantes por Card

**Persona:** Ana Costa
**Módulo:** Análise
**Prioridade:** Must Have
**Complexidade:** G — 1 semana
**Dependências:** US-005

### Narrativa

Como Ana, eu quero que o app extraia automaticamente blockers, decisões, evidências de progresso e próximos passos mencionados durante a reunião para que o Businessmap seja atualizado com informações estruturadas e úteis, não com a transcrição bruta.

### Critérios de Aceite

**Cenário 1 — Happy Path: Extração de Impedimento**

- Dado que a reunião discutiu um blocker associado ao card 1234 ("estamos bloqueados por falta de acesso ao ambiente")
- Quando a IA processa a transcrição no pós-processamento
- Então o blocker é extraído e categorizado como "Impedimento" para o card 1234
- E o texto do impedimento é uma síntese concisa, não a transcrição literal

**Cenário 2 — Extração de Decisão**

- Dado que a reunião registrou uma decisão ("decidimos adiar o card 1234 para a próxima sprint")
- Quando a IA processa a transcrição
- Então a decisão é extraída e categorizada como "Decisão" para o card 1234
- E o texto da decisão é preciso e sem ruído de conversa informal

**Cenário 3 — Menção Sem Informação Estruturada**

- Dado que a reunião mencionou o card 1234 apenas de passagem ("o card 1234 tá ok")
- Quando a IA processa a transcrição
- Então nenhuma evidência estruturada é gerada para esse card
- E o trecho é registrado como "Menção sem ação" — sem gerar comentário no Businessmap

### Regras de Negócio

- **RN-013:** As categorias de extração são: Impedimento, Decisão, Evidência de Progresso, Próximo Passo e Menção (sem ação). Somente as quatro primeiras geram comentários no Businessmap.
- **RN-014:** O texto extraído é uma síntese da IA com no máximo 3 parágrafos por categoria por card — nunca a transcrição literal.

### Edge Cases Críticos

- Comportamento quando o contexto é ambíguo: registrar como rascunho e marcar para revisão humana na tela de revisão
- Comportamento quando múltiplas categorias se aplicam ao mesmo trecho: gerar registros separados, um por categoria

### Requisitos Relacionados

RF-006, RF-008

---

### Módulo: Registro no Businessmap

---

## US-007 — Registro Automático de Evidências (Modo Automático)

**Persona:** Lucas Ferreira
**Módulo:** Registro
**Prioridade:** Must Have
**Complexidade:** M — 3-5 dias
**Dependências:** US-005, US-006

### Narrativa

Como Lucas, eu quero que o app registre automaticamente comentários e evidências nos cards do Businessmap após o encerramento da sessão para que eu não precise abrir o Businessmap manualmente e copiar o que foi dito.

### Critérios de Aceite

**Cenário 1 — Happy Path (Modo Automático)**

- Dado que a sessão foi encerrada, o modo automático está ativo nas settings e os cards foram identificados
- Quando o pós-processamento é concluído
- Então o app registra um comentário estruturado em cada card identificado via Businessmap API
- E o comentário contém: prefixo "[Daily Scribe — DD/MM/AAAA HH:MM]", data/hora da reunião e informações extraídas por categoria, no formato: prefixo na primeira linha, linha em branco, seções por categoria presentes (header em negrito + texto sintetizado), categorias ausentes omitidas
- E o app exibe uma notificação de conclusão com a lista dos cards atualizados

**Cenário 2 — Falha na API do Businessmap**

- Dado que o pós-processamento concluiu mas a Businessmap API retorna erro 5xx
- Quando o app tenta registrar o comentário
- Então o app retenta até 3 vezes com intervalo de 5 segundos entre tentativas
- E se todas falharem, salva o registro localmente com status "Pendente de sincronização"
- E notifica o usuário que o registro ficou pendente

**Cenário 3 — Token do Businessmap Inválido ou Expirado**

- Dado que o token do Businessmap configurado é inválido ou expirado
- Quando o app tenta autenticar na API
- Então o app exibe alerta específico: "Token do Businessmap inválido — verifique as Settings"
- E salva todos os registros localmente com status "Pendente de sincronização"

### Regras de Negócio

- **RN-015:** Todo comentário registrado no Businessmap inclui o prefixo "[Daily Scribe — DD/MM/AAAA HH:MM]" para rastreabilidade.
- **RN-016:** No modo automático, o registro ocorre sem intervenção do usuário após o pós-processamento.
- **RN-017:** Registros com status "Pendente de sincronização" podem ser reenviados manualmente a partir do histórico de sessões.

### Edge Cases Críticos

- Comportamento quando o card foi arquivado ou excluído no Businessmap: notificar o usuário e não tentar registrar
- Comportamento quando a reunião identificou 20+ cards: processar todos de forma assíncrona em fila, exibir progresso
- Comportamento quando uma retentativa gera duplicata: verificar existência antes de registrar. Idempotência por hash SHA-256 composto por (texto extraído + card ID + session UUID), armazenado no SQLite local. Antes de cada envio, o app consulta o SQLite para verificar se aquele hash já foi registrado com sucesso para aquele card naquela sessão.

### Requisitos Relacionados

RF-007, RF-008, RF-009

---

## US-008 — Revisar Registros Antes de Enviar (Modo de Revisão)

**Persona:** Ana Costa
**Módulo:** Registro
**Prioridade:** Should Have
**Complexidade:** M — 3-5 dias
**Dependências:** US-006, US-007

### Narrativa

Como Ana, eu quero revisar o que o app vai registrar em cada card antes que ele envie para o Businessmap para que eu possa corrigir interpretações erradas da IA antes que cheguem à ferramenta de gestão.

### Critérios de Aceite

**Cenário 1 — Happy Path**

- Dado que o modo de revisão está ativo nas settings e o pós-processamento foi concluído
- Quando o app está pronto para registrar no Businessmap
- Então o app exibe a tela de revisão com todos os registros agrupados por card
- E para cada registro exibe: card identificado, categoria, texto a ser postado
- E oferece as ações "Confirmar", "Editar" e "Descartar" para cada registro individualmente

**Cenário 2 — Edição de Registro**

- Dado que Ana está na tela de revisão e quer corrigir um texto
- Quando clica em "Editar" em um registro
- Então um campo de texto editável é exibido com o conteúdo atual da IA
- E Ana pode editar livremente e confirmar ou cancelar a edição antes de prosseguir

**Cenário 3 — Descarte de Registro**

- Dado que Ana identifica um registro incorreto
- Quando clica em "Descartar"
- Então uma confirmação é solicitada: "Este registro não será enviado ao Businessmap. Confirmar?"
- E ao confirmar, o registro é marcado como "Descartado" e removido da fila de envio

**Cenário 4 — Envio Parcial**

- Dado que Ana confirmou alguns registros e descartou outros
- Quando clica em "Enviar Confirmados"
- Então apenas os registros confirmados são enviados ao Businessmap
- E os descartados ficam com status "Descartado" no histórico local

### Regras de Negócio

- **RN-018:** No modo de revisão, nenhum dado é enviado ao Businessmap sem confirmação explícita do usuário.
- **RN-019:** A tela de revisão também é acessível a partir do histórico de sessões para reprocessar pendências anteriores.

### Edge Cases Críticos

- Comportamento quando o usuário fecha a tela de revisão sem confirmar: salvar todos os registros como "Pendente de revisão" no histórico
- Comportamento quando a sessão tem mais de 50 registros: paginar a lista de revisão para evitar scroll excessivo

### Requisitos Relacionados

RF-008, RF-009

---

### Módulo: Sugestões da IA

---

## US-009 — Sugestões Proativas Durante a Reunião

**Persona:** Lucas Ferreira
**Módulo:** Sugestões
**Prioridade:** Should Have
**Complexidade:** G — 1 semana
**Dependências:** US-003

### Narrativa

Como Lucas, eu quero que o app exiba sugestões discretas na tela durante a reunião quando identificar algo relevante (blocker, decisão pendente, inconsistência) para que eu possa agir no momento certo sem precisar lembrar de consultar o app.

### Critérios de Aceite

**Cenário 1 — Happy Path**

- Dado que a IA classifica o trecho em andamento como "Impedimento" ou "Decisão" (categorias que sempre disparam sugestão proativa)
- Quando o evento é detectado
- Então o app exibe uma notificação discreta (toast não bloqueante) com a sugestão
- E a notificação desaparece automaticamente após 10 segundos ou ao ser dispensada
- E a notificação não aparece na tela compartilhada em screen sharing

**Cenário 2 — Sugestão Dispensada**

- Dado que uma sugestão está sendo exibida
- Quando Lucas clica em "X" para dispensar
- Então a sugestão desaparece imediatamente e não é reapresentada para o mesmo trecho

**Cenário 3 — Sugestões Desativadas nas Settings**

- Dado que Lucas desativou sugestões proativas nas settings
- Quando a IA identifica algo relevante durante a reunião
- Então nenhuma notificação é exibida na tela
- E as identificações continuam sendo processadas e incluídas no pós-processamento normalmente

### Regras de Negócio

- **RN-020:** Sugestões proativas são não-bloqueantes — nunca interrompem a UI nem exigem ação imediata do usuário.
- **RN-021:** Máximo de 1 sugestão visível por vez. Sugestões excedentes são enfileiradas.
- **RN-022:** Sugestões não aparecem durante screen sharing (ver RNF-USAB-001).
- **RN-022b:** Sugestões proativas são disparadas quando a IA classifica o trecho como "Impedimento" ou "Decisão". As categorias "Evidência de Progresso", "Próximo Passo" e "Menção (sem ação)" não disparam sugestões proativas em tempo real — são processadas apenas no pós-processamento.

### Edge Cases Críticos

- Comportamento quando o usuário está com foco em outro app: exibir a notificação sem roubar o foco de janela
- Comportamento quando há mais de 10 sugestões enfileiradas: descartar as mais antigas, manter as 5 mais recentes na fila

### Requisitos Relacionados

RF-011

---

## US-010 — Solicitar Análise da IA Sob Demanda

**Persona:** Lucas Ferreira
**Módulo:** Sugestões
**Prioridade:** Could Have
**Complexidade:** P — ≤2 dias
**Dependências:** US-009

### Narrativa

Como Lucas, eu quero solicitar um resumo ou análise do contexto atual da reunião sob demanda para que eu possa obter insights da IA no momento em que precisar, não apenas quando ela decidir agir proativamente.

### Critérios de Aceite

**Cenário 1 — Happy Path**

- Dado que uma sessão está ativa
- Quando Lucas clica em "Pedir análise agora"
- Então a IA analisa a transcrição dos últimos N minutos configurados nas settings (padrão: 5 minutos)
- E exibe um resumo contextual do que foi discutido nesse período

**Cenário 2 — API Indisponível**

- Dado que Lucas solicita uma análise sob demanda
- Quando a Gemini API está indisponível
- Então o app exibe: "Análise indisponível no momento — API inacessível"
- E não trava a interface nem interrompe a captura

### Regras de Negócio

- **RN-023:** A janela de contexto para análise sob demanda é configurável nas settings (padrão: últimos 5 minutos).

### Edge Cases Críticos

- Comportamento quando a sessão tem menos tempo do que a janela configurada: analisar o que estiver disponível sem erro

### Requisitos Relacionados

RF-011

---

### Módulo: Notificações

---

## US-011 — Envio de Resumo por Slack

**Persona:** Ana Costa
**Módulo:** Notificações
**Prioridade:** Must Have
**Complexidade:** M — 3-5 dias
**Dependências:** US-002

### Narrativa

Como Ana, eu quero que o app envie automaticamente um resumo estruturado da reunião no Slack ao final de cada sessão para que toda a equipe tenha visibilidade imediata do que foi discutido sem que alguém precise escrever o resumo manualmente.

### Critérios de Aceite

**Cenário 1 — Happy Path**

- Dado que a sessão foi encerrada, o pós-processamento concluído e o Slack está configurado nas settings
- Quando o app finaliza o resumo
- Então o resumo é enviado para o canal ou DM configurado no Slack
- E o resumo inclui: data/hora e duração da reunião, lista de cards discutidos com as principais informações por card, blockers identificados e próximos passos
- E o app exibe confirmação de envio na interface

**Cenário 2 — Token do Slack Inválido**

- Dado que o token do Slack configurado é inválido
- Quando o app tenta enviar o resumo
- Então exibe alerta específico: "Não foi possível enviar ao Slack — verifique o token nas Settings"
- E salva o resumo localmente com status "Pendente de envio Slack"

**Cenário 3 — Slack Não Configurado**

- Dado que o token do Slack não foi configurado nas settings
- Quando o pós-processamento é concluído
- Então o envio por Slack é ignorado silenciosamente (sem erro ou aviso)
- E o resumo ainda é gerado e salvo localmente

### Regras de Negócio

- **RN-024:** O resumo enviado ao Slack é gerado pela IA com base na transcrição completa — não é a transcrição literal.
- **RN-025:** O canal ou DM de destino é configurado uma única vez nas settings; não é perguntado a cada sessão.

### Edge Cases Críticos

- Comportamento quando o canal Slack foi arquivado ou o bot foi removido: notificar com mensagem de erro específica
- Comportamento quando a API Slack retorna rate limit (429): aguardar e retentar uma vez após 60 segundos

### Requisitos Relacionados

RF-012, RF-013

---

## US-012 — Envio de Resumo por Email (Opcional)

**Persona:** Carlos Mendes
**Módulo:** Notificações
**Prioridade:** Could Have
**Complexidade:** P — ≤2 dias
**Dependências:** US-011

### Narrativa

Como Carlos, eu quero receber o resumo da reunião por email quando não puder acompanhar o Slack para que eu possa consultar o que foi decidido de onde estiver, sem precisar abrir o Businessmap.

### Critérios de Aceite

**Cenário 1 — Happy Path**

- Dado que o SMTP e o endereço de destino estão configurados nas settings e a sessão foi encerrada
- Quando o pós-processamento é concluído
- Então o app envia o resumo por email para o endereço configurado
- E o assunto do email segue o padrão: "Daily Scribe — Reunião DD/MM/AAAA HH:MM"

**Cenário 2 — SMTP Não Configurado**

- Dado que as configurações SMTP não foram preenchidas
- Quando o pós-processamento é concluído
- Então o envio por email é ignorado silenciosamente (sem erro ou aviso)

**Cenário 3 — Falha no Envio por SMTP**

- Dado que o SMTP está configurado mas ocorre falha no envio
- Quando o app tenta enviar
- Então exibe alerta com a mensagem de erro retornada pelo servidor SMTP
- E salva o email como "Pendente" para retentativa manual

### Regras de Negócio

- **RN-026:** O envio por email é totalmente opcional — a não configuração não gera nenhum erro ou aviso ao usuário.
- **RN-027:** O conteúdo do email é idêntico ao resumo enviado no Slack.

### Edge Cases Críticos

- Comportamento quando o SMTP requer autenticação e as credenciais estão erradas: exibir mensagem de erro específica com instrução de correção

### Requisitos Relacionados

RF-012, RF-013

---

### Módulo: Sessões Locais

---

## US-013 — Salvar Sessão Localmente

**Persona:** Lucas Ferreira
**Módulo:** Sessões
**Prioridade:** Must Have
**Complexidade:** P — ≤2 dias
**Dependências:** US-002

### Narrativa

Como Lucas, eu quero que cada sessão seja salva automaticamente no app para que eu possa consultar transcrições e ações de reuniões passadas quando precisar resgatar algum contexto.

### Critérios de Aceite

**Cenário 1 — Happy Path**

- Dado que a sessão foi encerrada e o pós-processamento concluído
- Quando o app finaliza o processamento
- Então a sessão é salva automaticamente no SQLite local com: data/hora, duração, transcrição completa, cards identificados, registros enviados e status de cada registro (enviado / pendente / descartado)

**Cenário 2 — Falha de Escrita no SQLite**

- Dado que ocorre um erro de escrita no SQLite (ex: disco cheio ou permissão negada)
- Quando o app tenta salvar a sessão
- Então o app exibe um alerta com a mensagem de erro
- E não silencia a falha

### Regras de Negócio

- **RN-028:** A sessão é salva automaticamente — sem necessidade de ação do usuário.
- **RN-029:** O banco de dados SQLite é armazenado na pasta de dados do app no diretório de usuário do macOS (`~/Library/Application Support/DailyScribe/`).

### Edge Cases Críticos

- Comportamento quando o banco de dados está corrompido: tentar recriar o banco e notificar o usuário sobre a perda do histórico anterior

### Requisitos Relacionados

RF-014

---

## US-014 — Consultar Histórico de Sessões

**Persona:** Lucas Ferreira
**Módulo:** Sessões
**Prioridade:** Should Have
**Complexidade:** P — ≤2 dias
**Dependências:** US-013

### Narrativa

Como Lucas, eu quero visualizar o histórico de sessões anteriores no app para que eu possa recuperar informações de reuniões passadas sem precisar recorrer ao Businessmap ou ao Slack.

### Critérios de Aceite

**Cenário 1 — Happy Path**

- Dado que existem sessões salvas no banco local
- Quando Lucas acessa a seção "Histórico" no app
- Então a lista de sessões é exibida em ordem cronológica decrescente
- E cada item exibe: data/hora, duração e número de cards atualizados

**Cenário 2 — Detalhe de Sessão**

- Dado que Lucas clica em uma sessão no histórico
- Quando a sessão é aberta
- Então exibe: transcrição completa, cards identificados com os registros enviados e status de sincronização de cada um

**Cenário 3 — Histórico Vazio**

- Dado que nenhuma sessão foi salva ainda
- Quando Lucas acessa a seção "Histórico"
- Então exibe estado vazio: "Nenhuma sessão registrada ainda. Inicie sua primeira sessão para começar."

### Regras de Negócio

- **RN-030:** O histórico é exibido localmente — sem sincronização com servidores externos.

### Edge Cases Críticos

- Comportamento quando o banco SQLite tem muitas sessões (100+): paginar a lista, não carregar tudo de uma vez em memória

### Requisitos Relacionados

RF-014, RF-015

---

## US-015 — Reenviar Registros Pendentes

**Persona:** Lucas Ferreira
**Módulo:** Sessões
**Prioridade:** Should Have
**Complexidade:** P — ≤2 dias
**Dependências:** US-013, US-007

### Narrativa

Como Lucas, eu quero reenviar para o Businessmap os registros que ficaram pendentes (por falha de API ou aguardando revisão) a partir do histórico de sessões para que nenhuma informação importante se perca definitivamente por falha técnica.

### Critérios de Aceite

**Cenário 1 — Happy Path**

- Dado que uma sessão no histórico tem registros com status "Pendente de sincronização"
- Quando Lucas clica em "Reenviar pendentes" na sessão
- Então o app tenta reenviar todos os registros pendentes para o Businessmap
- E atualiza o status para "Enviado" nos que tiveram sucesso
- E mantém "Pendente" nos que falharam, exibindo a mensagem de erro específica

**Cenário 2 — Sem Pendências**

- Dado que a sessão não tem registros pendentes
- Quando Lucas acessa a sessão no histórico
- Então a opção "Reenviar pendentes" não é exibida (ou está desabilitada com tooltip explicativo)

### Regras de Negócio

- **RN-031:** Ao reenviar, o app verifica duplicatas no Businessmap antes de registrar novamente para garantir idempotência.

### Requisitos Relacionados

RF-009, RF-010, RF-014

---

## US-018 — Excluir Sessão do Histórico

**Persona:** Lucas Ferreira
**Módulo:** Sessões
**Prioridade:** Should Have
**Complexidade:** P — ≤2 dias
**Dependências:** US-013, US-014

### Narrativa

Como Lucas, eu quero excluir sessões do histórico local para que eu possa remover reuniões com conteúdo sensível ou irrelevante e manter o histórico organizado.

### Critérios de Aceite

**Cenário 1 — Excluir Sessão Individual**

- Dado que o histórico exibe uma sessão salva
- Quando Lucas clica em "Excluir" na sessão
- Então o app exibe confirmação: "Excluir esta sessão? Todos os dados (transcrição, cards e registros) serão removidos permanentemente."
- E ao confirmar, a sessão é removida do SQLite e desaparece do histórico imediatamente

**Cenário 2 — Excluir Sessões Antigas em Lote**

- Dado que Lucas acessa as Settings
- Quando seleciona "Excluir sessões anteriores a [data]"
- Então o app exibe quantas sessões serão afetadas e pede confirmação
- E ao confirmar, as sessões selecionadas são removidas do SQLite

**Cenário 3 — Cancelar Exclusão**

- Dado que a confirmação de exclusão está exibida
- Quando Lucas clica em "Cancelar"
- Então nenhuma sessão é excluída e o histórico permanece inalterado

### Regras de Negócio

- **RN-037:** A exclusão de sessão é permanente e irreversível — não há lixeira ou desfazer.
- **RN-038:** Registros com status "Enviado" no Businessmap não são afetados pela exclusão local — apenas os dados locais são removidos.

### Requisitos Relacionados

RF-014, RF-015

---

### Módulo: Settings

---

## US-016a — Configurar Chave da Gemini API

**Persona:** Lucas Ferreira
**Módulo:** Settings
**Prioridade:** Must Have
**Complexidade:** P — ≤2 dias
**Dependências:** Nenhuma

### Narrativa

Como Lucas, eu quero configurar a chave da Gemini API nas settings do app para que o app possa transcrever e analisar as reuniões usando minha própria cota de API.

### Critérios de Aceite

**Cenário 1 — Happy Path**

- Dado que Lucas acessa a tela de Settings
- Quando preenche e salva a chave da Gemini API
- Então o app realiza um teste de conectividade com a Gemini API
- E se bem-sucedido, armazena a chave no Keychain nativo do macOS
- E o campo exibe apenas os últimos 4 caracteres ("…ABCD")
- E o app confirma: "Chave Gemini salva com sucesso"

**Cenário 2 — Chave Inválida**

- Dado que Lucas insere uma chave da Gemini API inválida
- Quando clica em "Salvar"
- Então o app exibe: "Chave Gemini inválida — verifique e tente novamente"
- E não salva a chave inválida no Keychain

**Cenário 3 — Remoção de Chave**

- Dado que Lucas quer remover a chave Gemini configurada
- Quando clica em "Remover"
- Então uma confirmação é exibida: "Remover a chave Gemini desativará a transcrição. Confirmar?"
- E ao confirmar, a chave é removida do Keychain e o campo fica em branco

### Regras de Negócio

- **RN-032:** _(ver RNF-SEC-001 — fonte de verdade sobre armazenamento de credenciais no Keychain)_
- **RN-033:** Somente a chave da Gemini API é obrigatória para o funcionamento mínimo. Businessmap e Slack são opcionais.
- **RN-034:** Os campos de chave exibem apenas os últimos 4 caracteres após salvos ("…ABCD") para evitar exposição acidental.

### Edge Cases Críticos

- Comportamento quando o Keychain do macOS está bloqueado: notificar que a chave não pode ser salva até o desbloqueio
- Comportamento quando o app é reinstalado: as chaves permanecem no Keychain do sistema e são recuperadas automaticamente

### Requisitos Relacionados

RF-016

---

## US-016b — Configurar Token e URL do Businessmap

**Persona:** Lucas Ferreira
**Módulo:** Settings
**Prioridade:** Must Have
**Complexidade:** P — ≤2 dias
**Dependências:** Nenhuma

### Narrativa

Como Lucas, eu quero configurar o token e a URL da instância do Businessmap nas settings do app para que o app possa registrar evidências e comentários nos cards corretos da minha organização.

### Critérios de Aceite

**Cenário 1 — Happy Path**

- Dado que Lucas acessa a tela de Settings
- Quando preenche a URL da instância (ex: `https://empresa.businessmap.io`) e o token do Businessmap e clica em "Salvar"
- Então o app valida o formato da URL e testa o token via Businessmap API
- E se bem-sucedido, armazena ambos no Keychain nativo do macOS
- E os campos exibem a URL completa e o token mascarado ("…ABCD")
- E o app confirma: "Businessmap configurado com sucesso"

**Cenário 2 — Token Inválido**

- Dado que Lucas insere um token do Businessmap inválido
- Quando clica em "Salvar"
- Então o app exibe: "Token do Businessmap inválido — verifique e tente novamente"
- E não salva o token inválido no Keychain

**Cenário 3 — URL Inválida**

- Dado que Lucas insere uma URL de instância com formato inválido
- Quando clica em "Salvar"
- Então o app exibe: "URL inválida — use o formato https://empresa.businessmap.io"
- E não salva nem URL nem token até que ambos sejam válidos

**Cenário 4 — Remoção**

- Dado que Lucas quer remover a configuração do Businessmap
- Quando clica em "Remover"
- Então uma confirmação é exibida: "Remover desativará o registro automático no Businessmap. Confirmar?"
- E ao confirmar, token e URL são removidos do Keychain

### Regras de Negócio

- **RN-032:** _(ver RNF-SEC-001)_
- **RN-033:** Token e URL do Businessmap são opcionais — a ausência desativa apenas o registro no Businessmap, sem afetar transcrição ou Slack.

### Requisitos Relacionados

RF-016

---

## US-016c — Configurar Token do Slack e SMTP

**Persona:** Lucas Ferreira
**Módulo:** Settings
**Prioridade:** Should Have
**Complexidade:** P — ≤2 dias
**Dependências:** Nenhuma

### Narrativa

Como Lucas, eu quero configurar as credenciais do Slack e do email SMTP nas settings do app para que os resumos das reuniões sejam enviados automaticamente para os canais certos ao final de cada sessão.

### Critérios de Aceite

**Cenário 1 — Configurar Token do Slack**

- Dado que Lucas acessa a tela de Settings
- Quando preenche o token do Slack e o canal de destino (ex: `#daily-reports`) e clica em "Salvar"
- Então o app valida que o bot Slack tem acesso ao canal informado
- E se válido, armazena o token no Keychain e o canal nas preferências
- E confirma: "Slack configurado — resumos serão enviados para #daily-reports"

**Cenário 2 — Canal Inválido ou Bot sem Acesso**

- Dado que Lucas informa um canal ao qual o bot não tem acesso
- Quando clica em "Salvar"
- Então o app exibe: "Bot sem acesso ao canal informado — adicione o bot ao canal e tente novamente"
- E não salva a configuração

**Cenário 3 — Configurar SMTP**

- Dado que Lucas acessa a tela de Settings e preenche host SMTP, porta, usuário, senha e email de destino
- Quando clica em "Salvar"
- Então o app testa a conexão SMTP com as credenciais fornecidas
- E se bem-sucedido, armazena as credenciais no Keychain e confirma: "Email configurado com sucesso"

**Cenário 4 — Credenciais SMTP Inválidas**

- Dado que Lucas insere credenciais SMTP incorretas
- Quando clica em "Salvar"
- Então o app exibe a mensagem de erro retornada pelo servidor SMTP
- E não salva as credenciais inválidas

### Regras de Negócio

- **RN-032:** _(ver RNF-SEC-001)_
- **RN-033:** Token Slack e configurações SMTP são totalmente opcionais — a ausência não gera erro nem aviso durante o uso do app.

### Requisitos Relacionados

RF-012, RF-013, RF-016

---

## US-017 — Configurar Preferências de Comportamento

**Persona:** Lucas Ferreira
**Módulo:** Settings
**Prioridade:** Must Have
**Complexidade:** P — ≤2 dias
**Dependências:** Nenhuma

### Narrativa

Como Lucas, eu quero configurar o comportamento do app (modo automático vs. com revisão, sugestões durante a reunião, canal Slack) para que o app se adapte ao meu fluxo de trabalho sem exigir ajustes a cada sessão.

### Critérios de Aceite

**Cenário 1 — Alterar Modo de Registro**

- Dado que Lucas acessa as Settings
- Quando altera a opção "Modo de registro" entre "Automático" e "Com revisão"
- Então a alteração é salva imediatamente
- E um tooltip explica a diferença entre os modos
- E a nova configuração é aplicada na próxima sessão

**Cenário 2 — Ativar/Desativar Sugestões Proativas**

- Dado que Lucas acessa as Settings
- Quando alterna o toggle "Sugestões durante a reunião"
- Então a preferência é salva imediatamente
- E na próxima sessão o comportamento reflete a configuração atualizada

**Cenário 3 — Configurar Canal Slack**

- Dado que Lucas acessa as Settings com o token Slack já configurado
- Quando preenche o campo "Canal ou DM" com "#daily-reports"
- Então o app valida que o bot tem acesso ao canal
- E confirma: "Canal validado e salvo"

### Regras de Negócio

- **RN-035:** Todas as preferências são aplicadas a partir da próxima sessão — sessões em andamento não são afetadas por mudanças nas settings.
- **RN-036:** O modo padrão ao instalar o app é "Com revisão" — mais conservador, evita registros não desejados na primeira use.

### Requisitos Relacionados

RF-016, RF-017

---

## US-019 — Configuração Guiada no Primeiro Acesso

**Persona:** Lucas Ferreira
**Módulo:** Settings
**Prioridade:** Must Have
**Complexidade:** P — ≤2 dias
**Dependências:** US-016a

### Narrativa

Como Lucas, eu quero ser guiado pela configuração inicial do app na primeira vez que o abro para que eu saiba exatamente o que preciso configurar e onde obter cada credencial antes de usar o app pela primeira vez.

### Critérios de Aceite

**Cenário 1 — Primeiro Acesso sem Configurações**

- Dado que nenhuma chave de API foi configurada e o app é aberto pela primeira vez
- Quando a tela principal é exibida
- Então o app exibe um wizard de configuração inicial com 3 passos: (1) Gemini API — obrigatória, com link direto para `https://aistudio.google.com/apikey`; (2) Businessmap — opcional mas recomendado, com link para as configurações de API da instância; (3) Slack/Email — opcionais
- E cada passo inclui campo de entrada com validação em tempo real

**Cenário 2 — Pular Configuração Opcional**

- Dado que Lucas está no passo de configuração do Businessmap ou Slack/Email
- Quando clica em "Pular por agora"
- Então o wizard avança para o próximo passo sem salvar nada para aquele serviço
- E ao finalizar, o app abre normalmente com as configurações salvas até ali

**Cenário 3 — App Reaberto com Configuração Parcial**

- Dado que Lucas configurou apenas a chave Gemini e fechou o app sem concluir as integrações opcionais
- Quando o app é reaberto
- Então o wizard não é exibido novamente
- E um banner discreto na tela principal indica quais integrações ainda não estão configuradas, com link direto para Settings

### Regras de Negócio

- **RN-039:** O wizard de primeiro acesso é exibido somente uma vez — ao abrir o app sem nenhuma chave configurada. Reabertura com configuração parcial usa o banner, não o wizard.

### Requisitos Relacionados

RF-016

---

## Regras de Negócio Globais

| ID          | Descrição                                                                                                                                                                                                                                            |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **RNG-001** | O app opera exclusivamente no macOS (Apple Silicon e Intel). Nenhum dado é enviado a servidores próprios — somente às APIs externas configuradas pelo usuário.                                                                                       |
| **RNG-002** | Nenhum conteúdo de transcrição ou dado de reunião é armazenado em servidores externos além das chamadas às APIs configuradas (Gemini, Businessmap, Slack, SMTP).                                                                                     |
| **RNG-003** | O app não possui sistema de autenticação próprio — é uma ferramenta local, instalada e usada diretamente.                                                                                                                                            |
| **RNG-004** | Uma única sessão de captura pode estar ativa por vez por instância do app.                                                                                                                                                                           |
| **RNG-005** | Toda ação do app no Businessmap é rastreável pelo prefixo "[Daily Scribe — DD/MM/AAAA HH:MM]" nos comentários criados.                                                                                                                               |
| **RNG-006** | O app não captura senhas, tokens de acesso a reuniões ou qualquer dado de autenticação além das chaves configuradas pelo usuário nas Settings.                                                                                                       |
| **RNG-007** | O áudio capturado durante a sessão nunca é salvo em disco. O áudio flui exclusivamente em memória (via chamadas à Gemini API para transcrição) e é descartado após a transcrição. Apenas a transcrição resultante é persistida localmente no SQLite. |

---

## Requisitos Funcionais

### Módulo: Captura

---

## RF-001 — Captura de Áudio em Nível de Sistema

**Módulo:** Captura
**User Stories:** US-001, US-002
**Prioridade:** Must Have

O sistema deve capturar o áudio do sistema operacional (não apenas do microfone). A invisibilidade durante screen sharing é especificada em RNF-USAB-001 — fonte de verdade para esse comportamento.

**Comportamento Esperado:**

- **Sucesso:** Captura iniciada, indicador de status "Gravando" exibido, timer de duração iniciando
- **Falha — Permissão negada:** Mensagem de erro com instrução de como conceder permissão em Ajustes de Sistema > Privacidade e Segurança
- **Estado inicial:** Botão "Iniciar Sessão" habilitado; botão "Encerrar Sessão" desabilitado

---

## RF-002 — Controle de Sessão (Iniciar / Encerrar)

**Módulo:** Captura
**User Stories:** US-001, US-002
**Prioridade:** Must Have

O sistema deve permitir iniciar e encerrar sessões de captura explicitamente. Ao encerrar, deve disparar o fluxo de pós-processamento em background.

**Regras de Validação:**

- Não é possível iniciar uma sessão se já houver uma ativa
- Não é possível encerrar uma sessão que não está ativa
- Não é possível iniciar uma sessão sem a chave Gemini configurada

**Comportamento Esperado:**

- **Sucesso — Início:** Status "Gravando", timer iniciado, botão "Iniciar" desabilitado, botão "Encerrar" habilitado
- **Sucesso — Encerramento:** Status "Processando…" com indicador de progresso por etapa (Analisando transcrição → Identificando cards → Extraindo informações → Registrando no Businessmap → Gerando resumo); pós-processamento disparado em background
- **Falha — Sem chave Gemini:** Início bloqueado com mensagem direcionando às Settings

---

## RF-003 — Modo Offline com Buffer de Áudio

**Módulo:** Captura
**User Stories:** US-004
**Prioridade:** Must Have

O sistema deve manter um buffer de áudio em memória quando a API de transcrição estiver indisponível, transcrevendo o conteúdo acumulado ao recuperar a conectividade.

**Regras de Validação:**

- Buffer máximo: 30 minutos de áudio
- Ao atingir o limite: exibir aviso e parar de bufferizar novos segmentos (não encerrar a sessão)

**Comportamento Esperado:**

- **Online:** Transcrição em tempo real com latência máxima de 3 segundos
- **Offline:** Indicador visual "Modo offline — capturando em buffer", sessão não interrompida
- **Retorno:** Buffer transcrito em batch e integrado à transcrição existente em ordem cronológica

---

### Módulo: Transcrição

---

## RF-004 — Transcrição em Tempo Real via Gemini API

**Módulo:** Transcrição
**User Stories:** US-003, US-004
**Prioridade:** Must Have

O sistema deve enviar segmentos de até 5 segundos de áudio para a Gemini API e exibir a transcrição resultante em tempo real na interface do app, com latência máxima de 3 segundos após o envio de cada segmento em condições normais de rede. Os outputs de texto gerados pela Gemini (transcrições, extrações, resumos) são produzidos no idioma detectado na fala, com fallback para PT-BR. O idioma dos outputs é configurável nas Settings (ver RF-017).

**Comportamento Esperado:**

- **Sucesso:** Texto exibido na interface à medida que o áudio é processado
- **Falha (5xx):** Retentativa automática com backoff exponencial (1s, 2s, 4s); após 3 falhas consecutivas, marcar trecho como "[não transcrito]"
- **Estado sem fala:** Nenhum texto exibido; status mantido como "Gravando"

---

## RF-005 — Gestão de Trechos Não Transcritos

**Módulo:** Transcrição
**User Stories:** US-003, US-004
**Prioridade:** Must Have

O sistema deve identificar trechos que não puderam ser transcritos por falha de API e incluí-los na sessão salva com marcação explícita e status de falha para consulta e retentativa.

**Comportamento Esperado:**

- **Na interface:** Trechos marcados como "[não transcrito]" em cor diferenciada do texto normal
- **Na sessão salva:** Status "falha de transcrição" com timestamp do trecho e número de retentativas realizadas

---

### Módulo: Análise

---

## RF-006 — Identificação de Cards do Businessmap na Transcrição

**Módulo:** Análise
**User Stories:** US-005, US-006
**Prioridade:** Must Have

O sistema deve analisar a transcrição completa para identificar menções a cards do Businessmap por número e por nome/descrição contextual, verificando a existência de cada card via Businessmap API.

**Regras de Validação:**

- Padrões aceitos de número: "card [N]", "#[N]", "cartão [N]", "[N]" (quando contexto implica card)
- Identificação por nome: raciocínio contextual da IA, com nível de confiança definido por: **alta** = identificado por número exato; **média** = identificado por nome com correspondência única no Businessmap; **baixa** = identificado por nome com múltiplos candidatos ou correspondência parcial

**Comportamento Esperado:**

- **Sucesso — por número:** Card identificado com confiança alta; badge exibido na tela de revisão
- **Sucesso — por nome:** Card identificado com indicação de nível de confiança
- **Falha — card não encontrado:** Trecho marcado "Card não identificado — revisar manualmente"
- **Falha — API Businessmap indisponível:** Identificação adiada; marcada como "pendente de verificação" para reprocessar ao final

---

## RF-007 — Extração e Categorização de Informações por Card

**Módulo:** Análise
**User Stories:** US-006, US-007
**Prioridade:** Must Have

O sistema deve extrair e categorizar informações relevantes de cada trecho associado a um card, nas categorias: Impedimento, Decisão, Evidência de Progresso, Próximo Passo e Menção (sem ação). Os textos extraídos são gerados no idioma detectado na fala (fallback PT-BR; configurável em RF-017).

**Comportamento Esperado:**

- **Sucesso:** Informações extraídas em formato estruturado, prontas para registro no Businessmap
- **Ambiguidade:** Trecho marcado como "rascunho — revisar" e apresentado na tela de revisão
- **Menção sem ação:** Registrado como menção sem gerar comentário no Businessmap

---

### Módulo: Registro

---

## RF-008 — Registro de Comentários/Evidências no Businessmap

**Módulo:** Registro
**User Stories:** US-007, US-008
**Prioridade:** Must Have

O sistema deve registrar os comentários e evidências extraídos pela IA nos cards correspondentes do Businessmap via API, com o prefixo identificador "[Daily Scribe — DD/MM/AAAA HH:MM]", garantindo idempotência nas retentativas. O formato do comentário é: prefixo na primeira linha, linha em branco, seções por categoria presente (header em negrito + texto sintetizado), categorias ausentes omitidas. Formato de referência definido em US-007, Cenário 1.

**Regras de Validação:**

- Verificar duplicata antes de registrar: não enviar o mesmo comentário duas vezes para o mesmo card na mesma sessão
- Consolidar múltiplas categorias de um mesmo card em um único comentário por sessão

**Comportamento Esperado:**

- **Sucesso:** Comentário criado no card; status "Enviado" na sessão local
- **Falha (4xx — token inválido):** Alerta específico; registros salvos como "Pendente de sincronização"
- **Falha (5xx):** Retentativa automática 3x com 5s de intervalo; se persistir, salvar como "Pendente"
- **Card arquivado/excluído:** Notificar usuário; não tentar registrar

---

## RF-009 — Tela de Revisão Pré-Envio

**Módulo:** Registro
**User Stories:** US-008
**Prioridade:** Should Have

O sistema deve, quando o modo de revisão está ativo, apresentar ao usuário todos os registros a serem enviados ao Businessmap para confirmação, edição ou descarte antes do envio efetivo.

**Comportamento Esperado:**

- **Sucesso:** Tela de revisão exibida com registros agrupados por card; opções Confirmar / Editar / Descartar por registro
- **Envio parcial:** Apenas registros confirmados enviados; descartados com status "Descartado"
- **Fechamento sem ação:** Todos os registros salvos com status "Pendente de revisão" no histórico

---

## RF-010 — Reenvio de Registros Pendentes

**Módulo:** Registro
**User Stories:** US-015
**Prioridade:** Should Have

O sistema deve permitir ao usuário reenviar registros com status "Pendente de sincronização" ou "Pendente de revisão" a partir do histórico de sessões, com verificação de duplicata antes de cada envio.

**Comportamento Esperado:**

- **Sucesso:** Registro enviado; status atualizado para "Enviado"
- **Falha:** Status mantido como "Pendente" com mensagem de erro detalhada

---

### Módulo: Sugestões

---

## RF-011 — Sugestões da IA Durante a Reunião

**Módulo:** Sugestões
**User Stories:** US-009, US-010
**Prioridade:** Should Have

O sistema deve exibir sugestões não-bloqueantes (toasts) durante a reunião quando a IA identificar eventos relevantes e responder a solicitações de análise de contexto sob demanda, sem aparecer em screen sharing.

**Comportamento Esperado:**

- **Sugestão proativa:** Toast com texto da sugestão, desaparece em 10s ou ao dispensar; não aparece em screen sharing
- **Análise sob demanda:** Painel com resumo dos últimos N minutos configurados nas settings
- **API indisponível:** Sugestões suprimidas silenciosamente; análise sob demanda exibe mensagem de erro

---

### Módulo: Notificações

---

## RF-012 — Envio de Resumo por Slack

**Módulo:** Notificações
**User Stories:** US-011
**Prioridade:** Must Have

O sistema deve enviar o resumo da reunião ao canal ou DM do Slack configurado nas settings ao final de cada sessão, quando o token Slack estiver configurado e válido. O resumo é gerado no idioma detectado na fala (fallback PT-BR; configurável em RF-017).

**Comportamento Esperado:**

- **Sucesso:** Resumo enviado; confirmação exibida no app
- **Falha (token inválido):** Alerta específico; resumo salvo localmente com status "Pendente de envio Slack"
- **Não configurado:** Envio ignorado silenciosamente, sem erro

---

## RF-013 — Envio de Resumo por Email (SMTP)

**Módulo:** Notificações
**User Stories:** US-012
**Prioridade:** Could Have

O sistema deve enviar o resumo da reunião por email via SMTP quando as configurações estiverem preenchidas nas settings, com assunto padronizado "Daily Scribe — Reunião DD/MM/AAAA HH:MM".

**Comportamento Esperado:**

- **Sucesso:** Email enviado; confirmação exibida no app
- **Falha SMTP:** Alerta com mensagem de erro retornada; email salvo como "Pendente"
- **Não configurado:** Envio ignorado silenciosamente, sem erro

---

### Módulo: Sessões

---

## RF-014 — Persistência Local de Sessões (SQLite)

**Módulo:** Sessões
**User Stories:** US-013, US-014
**Prioridade:** Must Have

O sistema deve salvar automaticamente cada sessão no banco de dados SQLite local ao final do pós-processamento, incluindo: transcrição completa, cards identificados, registros enviados e status de cada ação.

**Comportamento Esperado:**

- **Sucesso:** Sessão salva e disponível no histórico imediatamente
- **Falha de escrita:** Alerta exibido ao usuário; falha não é silenciosa

---

## RF-015 — Visualização do Histórico de Sessões

**Módulo:** Sessões
**User Stories:** US-014, US-015
**Prioridade:** Should Have

O sistema deve exibir o histórico de sessões em lista cronológica paginada, com detalhes de cada sessão (transcrição, cards, ações e status de sincronização).

**Comportamento Esperado:**

- **Lista com dados:** Sessões paginadas em ordem decrescente (mais recentes primeiro)
- **Lista vazia:** Estado vazio: "Nenhuma sessão registrada ainda."
- **Detalhe de sessão:** Transcrição completa, cards com registros e status por ação

---

### Módulo: Settings

---

## RF-016 — Gerenciamento de Chaves de API

**Módulo:** Settings
**User Stories:** US-016a, US-016b, US-016c, US-019
**Prioridade:** Must Have

O sistema deve permitir ao usuário configurar, validar, visualizar (mascarado) e remover as chaves de API (Gemini, Businessmap, Slack) e configurações SMTP, armazenando todas as credenciais no Keychain nativo do macOS.

**Regras de Validação:**

- Chave Gemini: obrigatória para uso do app; validada com teste de conectividade ao salvar
- Token Businessmap + URL da instância (ex: `https://empresa.businessmap.io`): ambos obrigatórios para registro de evidências; opcionais para uso mínimo do app
- Token Slack: opcional
- Configuração SMTP: opcional

**Comportamento Esperado:**

- **Salvar chave válida:** Armazenada no Keychain; campo exibe "…ABCD"
- **Salvar chave inválida:** Teste de conectividade falha; erro específico por serviço; chave não salva
- **Remover chave:** Confirmação exigida; funcionalidade dependente desativada após remoção

---

## RF-017 — Preferências de Comportamento do App

**Módulo:** Settings
**User Stories:** US-017
**Prioridade:** Must Have

O sistema deve permitir ao usuário configurar: modo de registro (automático / com revisão), sugestões proativas (ativadas / desativadas), canal/DM Slack, janela de análise sob demanda (em minutos) e idioma dos outputs da IA (padrão: detectado automaticamente da fala, fallback PT-BR).

**Comportamento Esperado:**

- **Alteração de preferência:** Salva imediatamente; aplicada na próxima sessão
- **Valores padrão:** Modo de registro = "Com revisão"; Sugestões proativas = Ativadas; Janela de análise = 5 minutos; Idioma dos outputs = detectado automaticamente da fala (fallback PT-BR)

---

## Requisitos Não Funcionais

---

## RNF-SEC-001 — Segurança: Armazenamento de Credenciais

O sistema deve armazenar todas as chaves e tokens de API exclusivamente no Keychain Services nativo do macOS, nunca em texto plano em arquivos de configuração, banco de dados SQLite ou memória persistente.

**Métrica:** 100% das chaves armazenadas via Keychain Services; nenhuma chave legível em arquivos locais do app.
**Verificação:** Auditoria de código; inspeção dos arquivos de configuração e do banco SQLite em tempo de execução.

---

## RNF-SEC-002 — Segurança: Privacidade dos Dados de Reunião

O sistema deve garantir que nenhum conteúdo de transcrição ou dado de reunião seja transmitido a servidores além das chamadas às APIs configuradas pelo usuário (Gemini, Businessmap, Slack, SMTP). Nenhuma telemetria, analytics ou log remoto deve ser implementado.

**Métrica:** Zero requisições de rede para domínios fora do conjunto configurado pelo usuário.
**Verificação:** Inspeção de tráfego de rede em ambiente controlado (ex: Charles Proxy ou Little Snitch).

---

## RNF-SEC-003 — Segurança: Sanitização de Inputs nas Settings

O sistema deve sanitizar todos os campos de entrada nas Settings antes de armazenar ou usar os valores, prevenindo injeção de comandos ou caracteres maliciosos em chamadas de sistema ou APIs.

**Métrica:** Nenhum input de Settings utilizado diretamente em chamadas de sistema sem sanitização prévia.
**Verificação:** Revisão de código; testes com inputs contendo caracteres especiais e strings de injeção.

---

## RNF-PERF-001 — Performance: Latência da Transcrição

O sistema deve exibir o texto transcrito em até 3 segundos após o envio de cada segmento de áudio à Gemini API. O app envia segmentos de até 5 segundos de áudio continuamente durante a captura, em condições normais de rede (>10 Mbps, latência <100ms para a Gemini API).

**Métrica:** 90% dos segmentos transcritos em ≤3 segundos medidos desde o envio do segmento à Gemini API até a exibição do texto na interface.
**Verificação:** Testes com segmentos de áudio sintéticos de duração conhecida; cronometragem desde o envio da chamada API até atualização da UI.

---

## RNF-PERF-002 — Performance: Pós-Processamento

O sistema deve completar o pós-processamento em background (análise, identificação de cards, geração de resumo) sem bloquear a UI, concluindo em até 3 minutos para reuniões de até 1 hora de duração. O pós-processamento deve usar chamadas paralelas à Gemini API (identificação e extração de múltiplos cards em paralelo) para atingir este SLA.

**Métrica:** Pós-processamento de 1h de reunião concluído em ≤3 minutos em Apple Silicon M1 ou superior, com chamadas paralelas.
**Verificação:** Testes com transcrições de duração conhecida; medição de tempo de início ao disparo da notificação de conclusão; validar que chamadas são feitas em paralelo (não sequencialmente).

---

## RNF-PERF-003 — Performance: Startup do App

O sistema deve estar pronto para uso (tela principal renderizada, conexão com SQLite estabelecida) em até 5 segundos após o usuário abrir o app.

**Métrica:** Cold start ≤5 segundos em macOS 14 ou superior, hardware Apple Silicon M1 e Intel Core i5.
**Verificação:** Medição com cronômetro em cold start nos dois tipos de hardware-alvo.

---

## RNF-USAB-001 — Usabilidade: Invisibilidade durante Screen Sharing

O sistema deve garantir que todas as suas janelas (principal e overlays de sugestão) nunca sejam capturáveis durante screen sharing. A implementação deve usar `setContentProtection(true)` da BrowserWindow do Electron (que internamente aplica `NSWindow.sharingType = .none` no macOS), garantindo que a janela seja excluída da captura de tela sem depender de detecção ativa do estado de screen sharing.

**Métrica:** 100% das janelas do app invisíveis para outros participantes durante screen sharing em macOS 13, 14 e 15.
**Verificação:** Teste manual com Google Meet em modo de screen sharing nos três sistemas operacionais; confirmar via segunda máquina que recebe o compartilhamento que as janelas do app não aparecem.

---

## RNF-USAB-002 — Usabilidade: Footprint Visual Mínimo

O sistema deve ocupar o mínimo de espaço na tela durante uma reunião — a janela principal deve ser redimensionável e os overlays de sugestão devem ter no máximo 400px de largura e não cobrir mais de 15% da área da tela.

**Métrica:** Overlay de sugestão ≤400px de largura; posicionado em canto configurável pelo usuário.
**Verificação:** Inspeção visual em resolução 1440×900 e 2560×1600.

---

## RNF-USAB-003 — Usabilidade: Operação em Background

O sistema deve continuar o pós-processamento em background após o fechamento da janela principal, emitindo uma notificação nativa do macOS ao concluir.

**Métrica:** Pós-processamento conclui e notificação é emitida mesmo com a janela principal fechada.
**Verificação:** Teste manual de fechar a janela durante o processamento e aguardar a notificação.

---

## RNF-INT-001 — Integrações: Resiliência a Falhas da Gemini API

O sistema deve implementar retentativa automática com backoff exponencial (1s, 2s, 4s) para todas as chamadas à Gemini API e entrar em modo offline com buffer de áudio ao detectar indisponibilidade prolongada.

**Métrica:** Nenhuma falha da Gemini API resulta em perda silenciosa de dados de transcrição.
**Verificação:** Testes com mock de API Gemini retornando 5xx; validação do comportamento de buffer e retentativa.

---

## RNF-INT-002 — Integrações: Resiliência a Falhas da Businessmap API

O sistema deve implementar retentativa automática (3 tentativas, 5s de intervalo) para chamadas à Businessmap API e salvar registros localmente com status "Pendente" quando todas as tentativas falharem.

**Métrica:** Nenhum registro é descartado silenciosamente por falha da API Businessmap.
**Verificação:** Testes com mock de API Businessmap retornando 5xx; verificação do status no banco SQLite.

---

## RNF-INT-003 — Integrações: Resiliência a Falhas do Slack API

O sistema deve lidar graciosamente com falhas na Slack API — salvar o resumo localmente e notificar o usuário — sem bloquear o registro no Businessmap nem o salvamento da sessão local.

**Métrica:** Falha no Slack não bloqueia nem atrasa o registro no Businessmap ou o salvamento da sessão.
**Verificação:** Testes com token Slack inválido; validação do fluxo independente entre os módulos.

---

## RNF-COMPAT-001 — Compatibilidade: macOS Apple Silicon

O sistema deve ser distribuído como Universal Binary executando nativamente (sem Rosetta) em Macs com Apple Silicon (M1, M2, M3 e posteriores).

**Métrica:** Build Universal Binary sem erros; execução nativa confirmada em Apple Silicon via `file app-binary` retornando `arm64`.
**Verificação:** Build com target `darwin-arm64`; instalação e execução em hardware Apple Silicon.

---

## RNF-COMPAT-002 — Compatibilidade: macOS Intel

O sistema deve executar sem degradação de performance em Macs Intel com macOS 13 (Ventura) ou superior.

**Métrica:** Build executável em Intel macOS 13+; latência de transcrição dentro dos limites de RNF-PERF-001.
**Verificação:** Build com target `darwin-x64`; teste em hardware Intel com macOS 13 ou superior.

---

## Matriz de Rastreabilidade

| User Story | Requisitos Funcionais  | Regras de Negócio               |
| ---------- | ---------------------- | ------------------------------- |
| US-001     | RF-001, RF-002         | RN-001, RN-003                  |
| US-002     | RF-001, RF-002         | RN-004, RN-005                  |
| US-003     | RF-004, RF-005         | RN-006, RN-007                  |
| US-004a    | RF-004, RF-005         | RN-009                          |
| US-004b    | RF-003, RF-004         | RN-008                          |
| US-004c    | RF-003, RF-004         | RN-008                          |
| US-005     | RF-006, RF-007         | RN-010, RN-011, RN-012          |
| US-006     | RF-006, RF-007         | RN-013, RN-014                  |
| US-007     | RF-007, RF-008         | RN-015, RN-016, RN-017          |
| US-008     | RF-008, RF-009         | RN-018, RN-019                  |
| US-009     | RF-011                 | RN-020, RN-021, RN-022, RN-022b |
| US-010     | RF-011                 | RN-023                          |
| US-011     | RF-012                 | RN-024, RN-025                  |
| US-012     | RF-013                 | RN-026, RN-027                  |
| US-013     | RF-014                 | RN-028, RN-029                  |
| US-014     | RF-014, RF-015         | RN-030                          |
| US-015     | RF-009, RF-010, RF-014 | RN-031                          |
| US-016a    | RF-016                 | RN-032, RN-033, RN-034          |
| US-016b    | RF-016                 | RN-032, RN-033                  |
| US-016c    | RF-012, RF-013, RF-016 | RN-032, RN-033                  |
| US-017     | RF-016, RF-017         | RN-035, RN-036                  |
| US-018     | RF-014, RF-015         | RN-037, RN-038                  |
| US-019     | RF-016                 | RN-039                          |

---

## Glossário Preliminar

| Termo                       | Definição                                                                                                                                            |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Sessão**                  | Período entre o início e o encerramento de uma captura de áudio pelo usuário. Equivale a uma reunião monitorada.                                     |
| **Card**                    | Item de trabalho gerenciado no Businessmap (ex-Kanbanize), identificado por número único ou nome.                                                    |
| **Pós-processamento**       | Etapa executada após o encerramento da sessão: análise da transcrição completa, identificação de cards, extração de informações e geração de resumo. |
| **Modo Automático**         | Configuração em que os registros são enviados ao Businessmap sem revisão manual após o pós-processamento.                                            |
| **Modo de Revisão**         | Configuração em que o usuário revisa, edita ou descarta cada registro antes do envio ao Businessmap.                                                 |
| **Buffer de Áudio**         | Armazenamento temporário em memória de segmentos de áudio não transcritos durante indisponibilidade da Gemini API.                                   |
| **Registro Pendente**       | Comentário/evidência gerado pela IA que ainda não foi enviado ao Businessmap (por falha de API, token inválido ou aguardando revisão do usuário).    |
| **Sugestão Proativa**       | Notificação discreta (toast) exibida pelo app durante a reunião quando a IA identifica algo relevante na conversa em tempo real.                     |
| **Keychain**                | Serviço nativo do macOS (Keychain Services) para armazenamento seguro de credenciais. Usado para guardar todas as chaves de API do usuário.          |
| **Evidência**               | Informação estruturada associada a um card do Businessmap — pode ser um impedimento, uma decisão, uma evidência de progresso ou um próximo passo.    |
| **Transcrição em Rascunho** | Versão preliminar da transcrição gerada em tempo real durante a sessão, antes do refinamento realizado no pós-processamento.                         |
| **Universal Binary**        | Formato de executável macOS que contém código nativo para Apple Silicon (arm64) e Intel (x86_64) em um único arquivo distribuível.                   |
