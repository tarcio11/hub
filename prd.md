# PRD — Daily Scribe

> Versão: 1.0
> Gerado em: 23 de abril de 2026
> Etapa 4 de 5 — Documento de Produto Completo
> Status: [ ] Rascunho  [ ] Em Revisão  [x] Aprovado para Tech Decisions
>
> Inputs utilizados: discovery.md | stories-requisitos.md (validado — Aprovado)

---

## 1. Resumo Executivo

Daily Scribe é um aplicativo desktop para macOS (Electron) que captura o áudio do sistema durante reuniões, transcreve via Gemini API, identifica cards do Businessmap mencionados na conversa, extrai informações estruturadas (bloqueios, decisões, evidências, próximos passos) e as registra automaticamente como comentários nesses cards. Ao final de cada sessão, o app envia um resumo estruturado por Slack e/ou email para toda a equipe.

### Contexto

Daily Scribe é uma ferramenta interna para times de desenvolvimento que usam o Businessmap (ex-Kanbanize) como rastreador de trabalho. Sem monetização. Público-alvo: times de ~10 pessoas. O produto nasce da dor recorrente de perda de memória institucional em reuniões: decisões tomadas verbalmente que nunca são documentadas, bloqueios identificados em dailies que nunca chegam ao card, próximos passos que ninguém registra.

### Por que agora

As ferramentas existentes de transcrição — Otter.ai, Fireflies.ai — apenas transcrevem reuniões, mas não agem de forma autônoma sobre ferramentas de gestão de projetos. O usuário ainda precisa copiar manualmente trechos da transcrição e colar no Businessmap. Essa fricção é suficiente para garantir que o registro não aconteça. Daily Scribe elimina essa fricção: o registro acontece sem nenhuma ação manual do usuário.

### 6 Funcionalidades Principais do MVP

1. **Captura de áudio do sistema invisível durante screen sharing** — captura o áudio de reuniões sem aparecer para os outros participantes ao compartilhar tela.
2. **Transcrição em tempo real via Gemini API** — segmentos de até 5s são enviados à API continuamente; texto aparece na interface em até 3 segundos.
3. **Identificação automática de cards por número e nome contextual** — reconhece referências como "card 1234", "#1234" ou "o card de login" e associa ao item correto no Businessmap.
4. **Extração de informações estruturadas** — classifica trechos nas categorias Impedimento, Decisão, Evidência de Progresso e Próximo Passo por card.
5. **Registro automático de comentários no Businessmap com idempotência** — envia comentários formatados nos cards identificados, garantindo que o mesmo registro nunca seja enviado duas vezes.
6. **Resumo pós-reunião por Slack/email** — gera e envia um resumo estruturado da reunião ao final de cada sessão.

### KPIs Principais

| KPI | Meta | Período |
|-----|------|---------|
| % sessões com ≥1 registro enviado ao Businessmap | ≥70% | Mês 1 |
| % registros confirmados sem edição no modo de revisão | ≥60% (mês 1), ≥75% (mês 3) | Mês 1 e 3 |
| Taxa de conclusão do pós-processamento | ≥95% | Contínuo |
| Sessões ativas por semana por usuário | ≥3 | Mês 2 |
| Tempo para primeira sessão bem-sucedida após instalação | ≤3 dias em ≥80% dos usuários | Semana 1 pós-lançamento |

---

## 2. Contexto e Problema

### O Cenário

Times de desenvolvimento em ambientes ágeis utilizam o Businessmap como rastreador central de itens de trabalho. As dailies e reuniões de revisão são o momento em que o status real dos cards é discutido: bloqueios são revelados, decisões são tomadas, próximos passos são combinados. No entanto, o Businessmap raramente é atualizado durante ou após essas reuniões — o custo de abrir cada card, digitar o comentário e salvar é suficiente para que a maioria das pessoas simplesmente não faça.

O resultado é uma divergência crescente entre o que o Businessmap mostra e o que realmente aconteceu. Decisões tomadas verbalmente que nunca são documentadas. Bloqueios que aparecem na daily mas nunca no card. Próximos passos que ninguém escreve. Quando alguém precisa entender o histórico de um card semanas depois, a única fonte de verdade são memórias individuais — ou seja, não há fonte de verdade.

### Por que as Ferramentas Existentes Falham

As soluções atuais resolvem problemas adjacentes, mas não o problema central: registrar automaticamente o que foi discutido no Businessmap, sem ação manual do usuário.

| Alternativa | O que faz | Limitação específica |
|-------------|-----------|---------------------|
| **Otter.ai** | Transcrição + resumo de reuniões | Não integra com Businessmap; exige cópia manual do trecho para o card |
| **Fireflies.ai** | Transcrição + resumo + integração limitada com PMs | Integração com Businessmap inexistente; integra com Jira mas não com Businessmap; usuário ainda precisa decidir o que copiar e para onde |
| **Anotação manual** | Notas durante a reunião | Compete com a participação ativa; quem anota não participa; quem participa não anota |
| **Threads no Slack** | Registro informal pós-reunião | Depende de iniciativa e disciplina individual; informação fica siloed no Slack, não associada ao card |
| **Notion AI / resumo manual** | Sumarização de texto colado manualmente | Exige que o usuário esteja no Notion durante a reunião, ou que cole a transcrição depois; não age no Businessmap |

### Diferencial Competitivo

> **"Daily Scribe é a única ferramenta que identifica automaticamente cards do Businessmap mencionados na reunião e registra evidências estruturadas neles sem nenhuma ação manual do usuário."**

Enquanto as ferramentas existentes param na transcrição, Daily Scribe fecha o ciclo: da fala à atualização do card, sem intervenção humana.

---

## 3. Personas

### Persona 1: Lucas Ferreira — Desenvolvedor Sênior

**Contexto de trabalho:** Lucas faz parte de um time ágil de 8 desenvolvedores que realiza daily standup de 15 minutos toda manhã no Google Meet. Durante a daily, os cards do Businessmap são discutidos verbalmente — bloqueios são levantados, decisões são tomadas — mas Lucas raramente abre o Businessmap durante a chamada e quase nunca o atualiza depois. Seu foco está no código, não na gestão.

**Objetivos:**
- Ter o histórico do Businessmap atualizado automaticamente, sem esforço manual
- Manter registro de decisões técnicas associadas aos cards para não repetir discussões

**Dores:**
- Informações valiosas (bloqueios, decisões de arquitetura) ficam apenas na memória das pessoas
- Sente culpa por não atualizar os cards, mas não tem tempo nem vontade de fazer isso manualmente
- Quando precisa resgatar o contexto de um card, não encontra nada documentado

**Comportamento digital:**
- Usa macOS como sistema primário; stack de ferramentas: VS Code, iTerm2, Slack, Google Meet
- Alta tolerância técnica: confortável com configurações via terminal, leitura de documentação
- Baixa tolerância a ferramentas que atrapalham o fluxo: fecha qualquer app que "roube" atenção durante o trabalho

**Cenário de uso típico:** Lucas abre o Daily Scribe antes da daily de segunda-feira. Clica em "Iniciar Sessão" e deixa o app minimizado enquanto a reunião acontece. Ao final, clica em "Encerrar Sessão" e continua trabalhando. Dez minutos depois, recebe uma notificação do sistema: "3 cards atualizados no Businessmap". Não precisou fazer mais nada.

**Citação representativa:**
> *"Eu sei que preciso atualizar os cards. Sei que é importante. Mas no fim do dia, entre a daily, o código e as PRs, simplesmente não acontece. Se pudesse acontecer sozinho, eu ficaria feliz."*

---

### Persona 2: Ana Costa — Product Manager

**Contexto de trabalho:** Ana coordena as dailies e é responsável por garantir que o Businessmap reflita o estado real do projeto. Ela depende que os desenvolvedores atualizem os cards com bloqueios e decisões, mas essa dependência raramente se concretiza. Ana frequentemente descobre que um card está parado há dias por um bloqueio que foi mencionado na daily mas nunca foi documentado.

**Objetivos:**
- Saber o que foi decidido por card e quais impedimentos foram levantados, sem precisar perguntar individualmente
- Ter o Businessmap atualizado após cada reunião sem perseguir o time

**Dores:**
- Depende da memória e boa vontade dos desenvolvedores para atualização dos cards — raramente funciona
- Perde tempo em reuniões de acompanhamento para descobrir informações que já foram ditas na daily
- Não consegue provar para stakeholders o que foi decidido ou quando um bloqueio surgiu

**Comportamento digital:**
- Usa macOS; ferramentas principais: Businessmap, Slack, Google Sheets, Google Meet
- Nível intermediário de habilidade técnica: confortável com configurações de UI, menos com linha de comando
- Tolerância média a bugs: aceita pequenas imperfeições se o valor for claro, mas abandona se a curva de aprendizado for muito alta

**Cenário de uso típico:** Ana encerra a daily clicando em "Encerrar Sessão" no Daily Scribe. A tela de revisão aparece com 4 registros agrupados por card. Ela lê rapidamente, corrige um trecho que a IA interpretou errado, confirma os outros três e clica em "Enviar Confirmados". Em seguida, abre o Businessmap e vê os comentários estruturados já registrados nos cards corretos. Sem perseguir ninguém.

**Citação representativa:**
> *"Toda semana eu pergunto: 'o que foi decidido sobre o card X?' e a resposta é sempre 'acho que a gente disse que ia…'. Eu preciso de registros, não de memórias."*

---

### Persona 3: Carlos Mendes — Business Analyst

**Contexto de trabalho:** Carlos participa de algumas reuniões estratégicas e de revisão, mas não está presente em todas as dailies. Ele não acessa o Businessmap com frequência — usa principalmente o Slack e email para se manter atualizado. Quando precisa entender o estado de um projeto ou o histórico de uma decisão, depende de outras pessoas para contar o que aconteceu.

**Objetivos:**
- Receber um resumo claro e organizado do que foi discutido e decidido, independentemente de ter participado da reunião
- Poder consultar o histórico de decisões sem precisar perguntar

**Dores:**
- Quando ausente de uma reunião, não tem como saber o que foi decidido a não ser que alguém o notifique proativamente — o que raramente acontece
- Recebe informações fragmentadas via Slack que não estão associadas ao contexto do card

**Comportamento digital:**
- Usa macOS; ferramentas principais: Slack, email, Google Docs, Confluence
- Nível iniciante no Businessmap — usa para consulta, não para atualização
- Baixa tolerância a configurações técnicas; espera que o app "simplesmente funcione"

**Cenário de uso típico:** Carlos estava em uma outra reunião quando a daily aconteceu. Às 10h30, recebe o resumo da reunião por email — assunto: "Daily Scribe — Reunião 14/04/2026 09:00". Abre o email, lê o resumo em 2 minutos: sabe que o card de autenticação tem um bloqueio pendente e que foi decidido adiar o deploy para sexta. Não precisou perguntar para ninguém.

**Citação representativa:**
> *"Eu fico sabendo das decisões importantes dias depois, quando o estrago já está feito. Se eu tivesse recebido um resumo logo depois da reunião, poderia ter reagido a tempo."*

---

## 4. Jornadas de Usuário

### Jornada 1: Lucas Ferreira — "Da daily ao Businessmap" (primeiro uso completo)

| Etapa | Ação | Touchpoint | Estado Emocional | Ponto de Fricção | Oportunidade |
|-------|------|-----------|-----------------|-----------------|--------------|
| **Antes da reunião** | Lucas abre o Daily Scribe antes da daily | Tela principal do app | Neutro / levemente curioso | Não sabe ao certo o que esperar | Wizard de primeiro acesso (US-019) guia a configuração; UX limpa reduz ansiedade |
| **Durante a reunião** | Clica em "Iniciar Sessão"; continua a reunião normalmente | Botão "Iniciar Sessão"; indicador "Gravando" | Confortável — não precisa fazer nada | Preocupação: "o app vai aparecer na minha tela compartilhada?" | Invisibilidade garantida por `setContentProtection(true)` (RNF-USAB-001); confirmação visual discreta |
| **Encerramento** | Ao final da daily, clica em "Encerrar Sessão" | Botão "Encerrar Sessão"; barra de progresso por etapa | Aliviado — reunião terminou | "Vai demorar muito?" | Indicador de progresso por etapa ("Analisando transcrição → Identificando cards…") reduz ansiedade de espera |
| **Pós-processamento** | App processa em background; Lucas volta ao trabalho | Notificação nativa do sistema | Produtivo — não foi interrompido | Nenhum — acontece em background | Notificação de conclusão com lista dos cards atualizados: momento de surpresa positiva |
| **Resultado final** | Lucas recebe notificação: "3 cards atualizados no Businessmap" | Notificação nativa macOS | **Encantado** — funcionou sem esforço | Nenhum neste ponto | Reforço do valor: cada sessão bem-sucedida aumenta a probabilidade de reuso |

**Momento de Ativação:** Primeira sessão em que ≥1 card é identificado e o registro é enviado com sucesso ao Businessmap — Lucas vê a notificação "3 cards atualizados" pela primeira vez.

**Ponto de Abandono Mais Provável:** Fricção no setup inicial — especialmente se a obtenção da chave da Gemini API não for trivial. Mitigação: US-019 inclui link direto para `https://aistudio.google.com/apikey` no passo 1 do wizard.

**Momento de Encantamento:** Receber a notificação de que 3 cards foram atualizados no Businessmap automaticamente, sem ter feito nada além de clicar em "Iniciar" e "Encerrar".

---

### Jornada 2: Ana Costa — "Revisão e envio pós-reunião"

| Etapa | Ação | Touchpoint | Estado Emocional | Ponto de Fricção | Oportunidade |
|-------|------|-----------|-----------------|-----------------|--------------|
| **Encerramento da sessão** | Ana clica em "Encerrar Sessão" ao final da daily | Botão "Encerrar Sessão"; barra de progresso | Focada — quer saber o que foi capturado | "Será que a IA entendeu tudo?" | Progresso por etapa com labels claros reduz incerteza sobre o que está acontecendo |
| **Tela de revisão** | App exibe tela de revisão com registros agrupados por card | Tela de revisão (RF-009) | Analítica — avaliando qualidade | Tela demorou para carregar ou tem muitos registros sem organização | Registros agrupados por card com badge de confiança; carregamento rápido (paginação se >50) |
| **Revisão por card** | Ana lê cada registro; corrige um texto que a IA interpretou errado | Campo de edição inline | Satisfeita com a maioria; frustrada com o registro errado | Edição não é intuitiva; falta contexto sobre de onde o texto veio | Botão "Editar" abre campo inline; contexto mostra trecho original da transcrição |
| **Envio seletivo** | Ana confirma 3 registros, descarta 1; clica em "Enviar Confirmados" | Botão "Confirmar" / "Descartar" / "Enviar Confirmados" | Confiante — ela controlou o que foi enviado | "Tenho certeza que descartei o certo?" | Confirmação de descarte com texto do registro; descartados ficam no histórico para auditoria |
| **Confirmação** | App exibe: "3 registros enviados ao Businessmap" | Notificação na UI + notificação nativa | **Encantada** — Businessmap foi atualizado e ela revisou tudo | Nenhum — controle total exercido | Vínculo direto para abrir os cards no Businessmap a partir da confirmação |

**Momento de Ativação:** Primeira vez que Ana confirma um registro no modo revisão e ele aparece como comentário estruturado no Businessmap — ela vê que o Daily Scribe capturou exatamente o que foi dito.

**Ponto de Abandono Mais Provável:** Tela de revisão lenta para carregar ou com muitos registros mal organizados — Ana não tem tempo para revisar 20+ itens sem estrutura. Mitigação: registros agrupados por card; paginação acima de 50 itens (US-008 edge case).

**Momento de Encantamento:** Ver um comentário claro, organizado e estruturado no Businessmap que captura com precisão o que foi dito na reunião — sem precisar ter escrito nada.

---

## 5. User Stories

### MODULE: Captura

---

### US-001 — Iniciar Captura de Áudio do Sistema

**Persona:** Lucas Ferreira | **Módulo:** Captura | **Prioridade:** Must Have | **Complexidade:** M — 3-5 dias | **Dependências:** Nenhuma

**Narrativa:** Como Lucas, eu quero iniciar a captura de áudio do sistema com um clique para que o app comece a registrar o que é dito na reunião sem que eu precise configurar nada manualmente a cada vez.

**Critérios de Aceite:**

- **Cenário 1 — Happy Path:** Dado que o app está aberto e o Google Meet está ativo no sistema; Quando Lucas clica em "Iniciar Sessão"; Então o app começa a capturar o áudio do sistema em tempo real; E o indicador de captura ativa é exibido na interface (status "Gravando"); E um timer de duração da sessão começa a contar.

- **Cenário 2 — Permissão de Áudio Não Concedida:** Dado que o macOS não concedeu permissão de acesso ao áudio do sistema ao app; Quando Lucas clica em "Iniciar Sessão"; Então o app exibe uma mensagem explicando como conceder a permissão em Ajustes de Sistema > Privacidade e Segurança > Microfone; E a captura não é iniciada até que a permissão seja concedida; E o botão "Iniciar Sessão" permanece disponível para nova tentativa após concessão.

- **Cenário 3 — Chave Gemini Não Configurada:** Dado que a chave da Gemini API não foi configurada nas settings; Quando Lucas tenta iniciar uma sessão; Então o app exibe um aviso informando que a chave Gemini é obrigatória; E exibe link direto para a tela de Settings.

**Regras de Negócio:** RN-001 (ver RNF-USAB-001 — fonte de verdade sobre invisibilidade durante screen sharing); RN-003: A captura não pode ser iniciada sem que a chave da Gemini API esteja configurada.

**Edge Cases Críticos:**
- Comportamento quando nenhum áudio está sendo produzido (silêncio prolongado): manter captura ativa sem erro ou timeout.
- Comportamento quando o Google Meet é fechado durante a captura: manter captura ativa sem encerrar a sessão automaticamente.
- Comportamento quando o macOS exige reconfirmação de permissão mid-session: não interromper captura em andamento.

**Requisitos Relacionados:** RF-001, RF-002

---

### US-002 — Encerrar Sessão de Captura

**Persona:** Lucas Ferreira | **Módulo:** Captura | **Prioridade:** Must Have | **Complexidade:** P — ≤2 dias | **Dependências:** US-001

**Narrativa:** Como Lucas, eu quero encerrar manualmente a sessão de captura quando a reunião termina para que o app inicie o processamento pós-reunião e registre as informações nos cards corretos.

**Critérios de Aceite:**

- **Cenário 1 — Happy Path:** Dado que uma sessão de captura está ativa; Quando Lucas clica em "Encerrar Sessão"; Então a captura de áudio para imediatamente; E o app exibe o status "Processando…" com indicador de progresso por etapa: "Analisando transcrição → Identificando cards → Extraindo informações → Registrando no Businessmap → Gerando resumo"; E a UI permanece responsiva durante o processamento (não bloqueia o usuário).

- **Cenário 2 — Encerramento com Dados Mínimos:** Dado que a sessão tem menos de 1 minuto de captura; Quando Lucas clica em "Encerrar Sessão"; Então o app exibe um aviso: "Sessão muito curta — deseja realmente encerrar?"; E oferece as opções "Encerrar assim mesmo" ou "Continuar sessão".

- **Cenário 3 — Falha no Início do Pós-Processamento:** Dado que a sessão foi encerrada mas a Gemini API está indisponível; Quando o app tenta iniciar o pós-processamento; Então o app salva a transcrição bruta localmente com status "Aguardando processamento"; E exibe notificação: "API indisponível — o processamento será retomado assim que a conexão for restabelecida"; E oferece a opção "Tentar novamente agora".

**Regras de Negócio:** RN-004: Ao encerrar a sessão, o áudio capturado não é salvo em disco — apenas a transcrição gerada pela Gemini é persistida localmente. RN-005: O pós-processamento acontece em background sem bloquear a UI.

**Edge Cases Críticos:**
- Comportamento quando o usuário fecha o app sem clicar em "Encerrar Sessão": perguntar se deseja encerrar a sessão ou continuar em background.
- Comportamento quando o sistema entra em sleep durante a sessão ativa: pausar captura e notificar o usuário ao retornar.
- Comportamento quando o pós-processamento está em andamento e o usuário fecha a janela: continuar em background e emitir notificação do sistema ao concluir.

**Requisitos Relacionados:** RF-001, RF-002, RF-007

---

### MODULE: Transcrição

---

### US-003 — Visualizar Transcrição em Tempo Real

**Persona:** Lucas Ferreira | **Módulo:** Transcrição | **Prioridade:** Should Have | **Complexidade:** M — 3-5 dias | **Dependências:** US-001

**Narrativa:** Como Lucas, eu quero visualizar a transcrição em tempo real durante a reunião para que eu possa verificar se o app está captando corretamente o que está sendo dito.

**Critérios de Aceite:**

- **Cenário 1 — Happy Path:** Dado que uma sessão de captura está ativa e o áudio do sistema está sendo recebido; Quando uma fala é detectada; Então a transcrição do segmento de áudio aparece na interface em até 3 segundos após o envio do segmento à Gemini API (o app envia segmentos de até 5s de áudio continuamente durante a captura); E o texto é exibido em scroll contínuo, sempre exibindo o trecho mais recente na parte inferior.

- **Cenário 2 — Latência Alta da Gemini API:** Dado que a Gemini API está respondendo com latência acima do normal; Quando o áudio é enviado para transcrição; Então a interface exibe um indicador visual "processando…" enquanto aguarda a resposta; E o texto aparece assim que chega, sem perda de conteúdo.

- **Cenário 3 — Falha Temporária da Gemini API:** Dado que a Gemini API retorna erro em uma chamada; Quando o app tenta transcrever um trecho; Então o app retenta automaticamente até 3 vezes com backoff exponencial (1s, 2s, 4s); E se todas as tentativas falharem, o trecho é marcado como "[não transcrito]" na interface em cor diferenciada; E a captura de áudio continua sem interrupção.

**Regras de Negócio:** RN-006: A transcrição exibida em tempo real é um rascunho — pode ser refinada no pós-processamento. RN-007: Trechos marcados como "[não transcrito]" são incluídos na sessão salva localmente para retentativa no pós-processamento.

**Edge Cases Críticos:**
- Comportamento quando múltiplas pessoas falam simultaneamente: transcrever o melhor possível sem travar a interface.
- Comportamento quando o áudio tem muito ruído de fundo: transcrever com melhor esforço, sem bloquear.
- Comportamento quando a reunião dura mais de 2 horas: manter scroll fluido e não acumular memória excessiva.

**Requisitos Relacionados:** RF-004, RF-005

---

### US-004a — Retentativa Automática de Transcrição com Backoff

**Persona:** Lucas Ferreira | **Módulo:** Transcrição | **Prioridade:** Must Have | **Complexidade:** P — ≤2 dias | **Dependências:** US-001

**Narrativa:** Como Lucas, eu quero que o app retente automaticamente a transcrição quando a Gemini API retorna erro para que trechos individuais não sejam perdidos por falhas transitórias de serviço.

**Critérios de Aceite:**

- **Cenário 1 — Falha Temporária (API retorna 5xx):** Dado que a sessão está ativa e a Gemini API retorna erro 5xx em um segmento; Quando o app detecta a falha; Então o app retenta a transcrição com backoff exponencial: 1ª tentativa após 1s, 2ª após 2s, 3ª após 4s; E se todas as 3 tentativas falharem, o trecho é marcado como "[não transcrito]" em cor diferenciada na interface; E a captura de áudio continua sem interrupção.

- **Cenário 2 — Recuperação antes de Esgotar Tentativas:** Dado que a Gemini API retornou 5xx e o app está na fila de retentativas; Quando a API recupera antes de esgotar as tentativas; Então o trecho é transcrito normalmente e exibido na interface; E nenhuma marcação de erro é exibida.

**Regras de Negócio:** RN-009: O áudio em buffer não é salvo em disco permanentemente — é transcrito e então descartado da memória.

**Edge Cases Críticos:**
- Comportamento quando a retentativa pós-reconexão também falha: manter o trecho como "[não transcrito]" na sessão salva.

**Requisitos Relacionados:** RF-004, RF-005

---

### US-004b — Modo Offline com Buffer de Áudio

**Persona:** Lucas Ferreira | **Módulo:** Transcrição | **Prioridade:** Must Have | **Complexidade:** M — 3-5 dias | **Dependências:** US-001

**Narrativa:** Como Lucas, eu quero que o app entre em modo offline e continue capturando áudio quando a Gemini API fica indisponível por mais de 2 minutos para que o conteúdo da reunião não seja perdido durante uma interrupção prolongada.

**Critérios de Aceite:**

- **Cenário 1 — Detecção de Indisponibilidade Prolongada:** Dado que a Gemini API está sem resposta por mais de 2 minutos; Quando o app detecta a indisponibilidade prolongada; Então o app exibe um aviso visível na interface: "API indisponível — capturando em modo offline"; E continua coletando áudio em buffer em memória (limite: 30 minutos — ~80–300 MB de RAM dependendo da taxa de amostragem).

- **Cenário 2 — Retorno da API:** Dado que o app está em modo offline com áudio em buffer; Quando a API recupera; Então o buffer completo é transcrito em batch em ordem cronológica; E o indicador de modo offline desaparece após o processamento do buffer.

- **Cenário 3 — Limite de Buffer Atingido:** Dado que o app está em modo offline e o buffer atingiu 30 minutos de áudio; Quando o limite é detectado; Então o app exibe aviso: "Limite de buffer atingido — novos trechos não serão capturados até a API recuperar"; E para de bufferizar novos segmentos sem encerrar a sessão.

**Regras de Negócio:** RN-008: O buffer de áudio offline tem limite de 30 minutos (estimativa de impacto em RAM: ~80–300 MB dependendo da taxa de amostragem). Se excedido, o app exibe aviso e para de bufferizar novos segmentos sem encerrar a sessão.

**Edge Cases Críticos:**
- Comportamento quando o limite de 30 minutos do buffer é atingido: exibir aviso claro sem encerrar a sessão silenciosamente.

**Requisitos Relacionados:** RF-003, RF-004

---

### US-004c — Resiliência a Queda de Rede

**Persona:** Lucas Ferreira | **Módulo:** Transcrição | **Prioridade:** Must Have | **Complexidade:** P — ≤2 dias | **Dependências:** US-004b

**Narrativa:** Como Lucas, eu quero que o app detecte automaticamente quedas de rede e entre em modo offline sem encerrar a sessão para que a reunião continue sendo capturada mesmo com instabilidade de conexão.

**Critérios de Aceite:**

- **Cenário 1 — Queda de Rede Detectada:** Dado que uma sessão está ativa e a conexão de rede cai; Quando o app detecta a queda; Então o app entra em modo offline automaticamente sem encerrar a sessão; E mantém captura de áudio em buffer em memória (comportamento idêntico ao US-004b); E exibe indicador: "Sem conexão — capturando em buffer".

- **Cenário 2 — Retorno de Conectividade:** Dado que o app está em modo offline por queda de rede; Quando a conectividade é restabelecida; Então o app retoma a transcrição do ponto onde parou, processando o buffer em ordem cronológica; E o indicador de modo offline desaparece.

**Regras de Negócio:** RN-008 (ver US-004b — as regras de buffer se aplicam igualmente a quedas de rede).

**Requisitos Relacionados:** RF-003, RF-004

---

### MODULE: Análise

---

### US-005 — Identificação Automática de Cards por Número

**Persona:** Lucas Ferreira | **Módulo:** Análise | **Prioridade:** Must Have | **Complexidade:** M — 3-5 dias | **Dependências:** US-003

**Narrativa:** Como Lucas, eu quero que o app identifique automaticamente menções a cards do Businessmap pelo número (ex: "card 1234", "#1234") durante a análise da transcrição para que as informações sejam associadas ao card correto sem que eu precise indicar manualmente.

**Critérios de Aceite:**

- **Cenário 1 — Happy Path:** Dado que a transcrição contém a expressão "card 1234" ou "#1234"; Quando a IA analisa o trecho no pós-processamento; Então o card de número 1234 é identificado e associado ao trecho da conversa; E a identificação é marcada visualmente na tela de revisão (badge com o número do card).

- **Cenário 2 — Menção por Nome sem Número:** Dado que a transcrição menciona o card pelo nome (ex: "o card de login") sem número; Quando a IA analisa o trecho e encontra correspondência no Businessmap; Então o card é identificado e associado ao trecho; E o nível de confiança da identificação é indicado: alta = identificado por número exato; média = identificado por nome com correspondência única no Businessmap; baixa = identificado por nome com múltiplos candidatos ou correspondência parcial.

- **Cenário 3 — Card Não Encontrado no Businessmap:** Dado que a transcrição menciona um número ou nome de card; Quando a IA consulta o Businessmap e não encontra correspondência; Então o trecho é marcado como "Card não identificado — revisar manualmente"; E o usuário é notificado ao final do pós-processamento com a lista de trechos não associados.

**Regras de Negócio:** RN-010: A identificação por número é case-insensitive e tolera variações: "card 1234", "Card #1234", "cartão 1234", "#1234". RN-011: Um mesmo trecho pode ser associado a mais de um card se múltiplos forem mencionados no mesmo contexto. RN-012: A identificação por nome usa raciocínio contextual da IA (não pesquisa exata de string).

**Edge Cases Críticos:**
- Comportamento quando o mesmo card é mencionado múltiplas vezes: consolidar todas as menções em um único conjunto de registros para aquele card.
- Comportamento quando a API do Businessmap está indisponível durante a análise: marcar card como "a verificar" e retentar no final do pós-processamento.
- Comportamento quando há ambiguidade (ex: "card de login" pode ser múltiplos cards): listar candidatos e pedir confirmação do usuário na tela de revisão.

**Requisitos Relacionados:** RF-006, RF-007

---

### US-006 — Extração de Informações Relevantes por Card

**Persona:** Ana Costa | **Módulo:** Análise | **Prioridade:** Must Have | **Complexidade:** G — 1 semana | **Dependências:** US-005

**Narrativa:** Como Ana, eu quero que o app extraia automaticamente blockers, decisões, evidências de progresso e próximos passos mencionados durante a reunião para que o Businessmap seja atualizado com informações estruturadas e úteis, não com a transcrição bruta.

**Critérios de Aceite:**

- **Cenário 1 — Happy Path: Extração de Impedimento:** Dado que a reunião discutiu um blocker associado ao card 1234 ("estamos bloqueados por falta de acesso ao ambiente"); Quando a IA processa a transcrição no pós-processamento; Então o blocker é extraído e categorizado como "Impedimento" para o card 1234; E o texto do impedimento é uma síntese concisa, não a transcrição literal.

- **Cenário 2 — Extração de Decisão:** Dado que a reunião registrou uma decisão ("decidimos adiar o card 1234 para a próxima sprint"); Quando a IA processa a transcrição; Então a decisão é extraída e categorizada como "Decisão" para o card 1234; E o texto da decisão é preciso e sem ruído de conversa informal.

- **Cenário 3 — Menção Sem Informação Estruturada:** Dado que a reunião mencionou o card 1234 apenas de passagem ("o card 1234 tá ok"); Quando a IA processa a transcrição; Então nenhuma evidência estruturada é gerada para esse card; E o trecho é registrado como "Menção sem ação" — sem gerar comentário no Businessmap.

**Regras de Negócio:** RN-013: As categorias de extração são: Impedimento, Decisão, Evidência de Progresso, Próximo Passo e Menção (sem ação). Somente as quatro primeiras geram comentários no Businessmap. RN-014: O texto extraído é uma síntese da IA com no máximo 3 parágrafos por categoria por card — nunca a transcrição literal.

**Edge Cases Críticos:**
- Comportamento quando o contexto é ambíguo: registrar como rascunho e marcar para revisão humana na tela de revisão.
- Comportamento quando múltiplas categorias se aplicam ao mesmo trecho: gerar registros separados, um por categoria.

**Requisitos Relacionados:** RF-006, RF-008

---

### MODULE: Registro

---

### US-007 — Registro Automático de Evidências (Modo Automático)

**Persona:** Lucas Ferreira | **Módulo:** Registro | **Prioridade:** Must Have | **Complexidade:** M — 3-5 dias | **Dependências:** US-005, US-006

**Narrativa:** Como Lucas, eu quero que o app registre automaticamente comentários e evidências nos cards do Businessmap após o encerramento da sessão para que eu não precise abrir o Businessmap manualmente e copiar o que foi dito.

**Critérios de Aceite:**

- **Cenário 1 — Happy Path (Modo Automático):** Dado que a sessão foi encerrada, o modo automático está ativo nas settings e os cards foram identificados; Quando o pós-processamento é concluído; Então o app registra um comentário estruturado em cada card identificado via Businessmap API; E o comentário contém: prefixo "[Daily Scribe — DD/MM/AAAA HH:MM]", data/hora da reunião e informações extraídas por categoria, no formato: prefixo na primeira linha, linha em branco, seções por categoria presentes (header em negrito + texto sintetizado), categorias ausentes omitidas; E o app exibe uma notificação de conclusão com a lista dos cards atualizados.

- **Cenário 2 — Falha na API do Businessmap:** Dado que o pós-processamento concluiu mas a Businessmap API retorna erro 5xx; Quando o app tenta registrar o comentário; Então o app retenta até 3 vezes com intervalo de 5 segundos entre tentativas; E se todas falharem, salva o registro localmente com status "Pendente de sincronização"; E notifica o usuário que o registro ficou pendente.

- **Cenário 3 — Token do Businessmap Inválido ou Expirado:** Dado que o token do Businessmap configurado é inválido ou expirado; Quando o app tenta autenticar na API; Então o app exibe alerta específico: "Token do Businessmap inválido — verifique as Settings"; E salva todos os registros localmente com status "Pendente de sincronização".

**Regras de Negócio:** RN-015: Todo comentário registrado no Businessmap inclui o prefixo "[Daily Scribe — DD/MM/AAAA HH:MM]" para rastreabilidade. RN-016: No modo automático, o registro ocorre sem intervenção do usuário após o pós-processamento. RN-017: Registros com status "Pendente de sincronização" podem ser reenviados manualmente a partir do histórico de sessões.

**Edge Cases Críticos:**
- Comportamento quando o card foi arquivado ou excluído no Businessmap: notificar o usuário e não tentar registrar.
- Comportamento quando a reunião identificou 20+ cards: processar todos de forma assíncrona em fila, exibir progresso.
- Idempotência por hash SHA-256 composto por (texto extraído + card ID + session UUID), armazenado no SQLite local. Antes de cada envio, o app consulta o SQLite para verificar se aquele hash já foi registrado com sucesso.

**Requisitos Relacionados:** RF-007, RF-008, RF-009

---

### US-008 — Revisar Registros Antes de Enviar (Modo de Revisão)

**Persona:** Ana Costa | **Módulo:** Registro | **Prioridade:** Should Have | **Complexidade:** M — 3-5 dias | **Dependências:** US-006, US-007

**Narrativa:** Como Ana, eu quero revisar o que o app vai registrar em cada card antes que ele envie para o Businessmap para que eu possa corrigir interpretações erradas da IA antes que cheguem à ferramenta de gestão.

**Critérios de Aceite:**

- **Cenário 1 — Happy Path:** Dado que o modo de revisão está ativo nas settings e o pós-processamento foi concluído; Quando o app está pronto para registrar no Businessmap; Então o app exibe a tela de revisão com todos os registros agrupados por card; E para cada registro exibe: card identificado, categoria, texto a ser postado; E oferece as ações "Confirmar", "Editar" e "Descartar" para cada registro individualmente.

- **Cenário 2 — Edição de Registro:** Dado que Ana está na tela de revisão e quer corrigir um texto; Quando clica em "Editar" em um registro; Então um campo de texto editável é exibido com o conteúdo atual da IA; E Ana pode editar livremente e confirmar ou cancelar a edição antes de prosseguir.

- **Cenário 3 — Descarte de Registro:** Dado que Ana identifica um registro incorreto; Quando clica em "Descartar"; Então uma confirmação é solicitada: "Este registro não será enviado ao Businessmap. Confirmar?"; E ao confirmar, o registro é marcado como "Descartado" e removido da fila de envio.

- **Cenário 4 — Envio Parcial:** Dado que Ana confirmou alguns registros e descartou outros; Quando clica em "Enviar Confirmados"; Então apenas os registros confirmados são enviados ao Businessmap; E os descartados ficam com status "Descartado" no histórico local.

**Regras de Negócio:** RN-018: No modo de revisão, nenhum dado é enviado ao Businessmap sem confirmação explícita do usuário. RN-019: A tela de revisão também é acessível a partir do histórico de sessões para reprocessar pendências anteriores.

**Edge Cases Críticos:**
- Comportamento quando o usuário fecha a tela de revisão sem confirmar: salvar todos os registros como "Pendente de revisão" no histórico.
- Comportamento quando a sessão tem mais de 50 registros: paginar a lista de revisão para evitar scroll excessivo.

**Requisitos Relacionados:** RF-008, RF-009

---

### MODULE: Sugestões

---

### US-009 — Sugestões Proativas Durante a Reunião

**Persona:** Lucas Ferreira | **Módulo:** Sugestões | **Prioridade:** Should Have | **Complexidade:** G — 1 semana | **Dependências:** US-003

**Narrativa:** Como Lucas, eu quero que o app exiba sugestões discretas na tela durante a reunião quando identificar algo relevante (blocker, decisão pendente) para que eu possa agir no momento certo sem precisar lembrar de consultar o app.

**Critérios de Aceite:**

- **Cenário 1 — Happy Path:** Dado que a IA classifica o trecho em andamento como "Impedimento" ou "Decisão"; Quando o evento é detectado; Então o app exibe uma notificação discreta (toast não bloqueante) com a sugestão; E a notificação desaparece automaticamente após 10 segundos ou ao ser dispensada; E a notificação não aparece na tela compartilhada em screen sharing.

- **Cenário 2 — Sugestão Dispensada:** Dado que uma sugestão está sendo exibida; Quando Lucas clica em "X" para dispensar; Então a sugestão desaparece imediatamente e não é reapresentada para o mesmo trecho.

- **Cenário 3 — Sugestões Desativadas nas Settings:** Dado que Lucas desativou sugestões proativas nas settings; Quando a IA identifica algo relevante durante a reunião; Então nenhuma notificação é exibida na tela; E as identificações continuam sendo processadas e incluídas no pós-processamento normalmente.

**Regras de Negócio:** RN-020: Sugestões proativas são não-bloqueantes — nunca interrompem a UI nem exigem ação imediata do usuário. RN-021: Máximo de 1 sugestão visível por vez; sugestões excedentes são enfileiradas (máximo 5 na fila; mais antigas descartadas além do limite). RN-022: Sugestões não aparecem durante screen sharing. RN-022b: Sugestões proativas são disparadas apenas para "Impedimento" ou "Decisão"; as categorias "Evidência de Progresso", "Próximo Passo" e "Menção (sem ação)" não disparam sugestões em tempo real — são processadas apenas no pós-processamento.

**Edge Cases Críticos:**
- Comportamento quando o usuário está com foco em outro app: exibir a notificação sem roubar o foco de janela.
- Comportamento quando há mais de 10 sugestões enfileiradas: descartar as mais antigas, manter as 5 mais recentes na fila.

**Requisitos Relacionados:** RF-011

---

### US-010 — Solicitar Análise da IA Sob Demanda

**Persona:** Lucas Ferreira | **Módulo:** Sugestões | **Prioridade:** Could Have | **Complexidade:** P — ≤2 dias | **Dependências:** US-009

**Narrativa:** Como Lucas, eu quero solicitar um resumo ou análise do contexto atual da reunião sob demanda para que eu possa obter insights da IA no momento em que precisar.

**Critérios de Aceite:**

- **Cenário 1 — Happy Path:** Dado que uma sessão está ativa; Quando Lucas clica em "Pedir análise agora"; Então a IA analisa a transcrição dos últimos N minutos configurados nas settings (padrão: 5 minutos); E exibe um resumo contextual do que foi discutido nesse período.

- **Cenário 2 — API Indisponível:** Dado que Lucas solicita uma análise sob demanda; Quando a Gemini API está indisponível; Então o app exibe: "Análise indisponível no momento — API inacessível"; E não trava a interface nem interrompe a captura.

**Regras de Negócio:** RN-023: A janela de contexto para análise sob demanda é configurável nas settings (padrão: últimos 5 minutos).

**Edge Cases Críticos:**
- Comportamento quando a sessão tem menos tempo do que a janela configurada: analisar o que estiver disponível sem erro.

**Requisitos Relacionados:** RF-011

---

### MODULE: Notificações

---

### US-011 — Envio de Resumo por Slack

**Persona:** Ana Costa | **Módulo:** Notificações | **Prioridade:** Must Have | **Complexidade:** M — 3-5 dias | **Dependências:** US-002

**Narrativa:** Como Ana, eu quero que o app envie automaticamente um resumo estruturado da reunião no Slack ao final de cada sessão para que toda a equipe tenha visibilidade imediata do que foi discutido.

**Critérios de Aceite:**

- **Cenário 1 — Happy Path:** Dado que a sessão foi encerrada, o pós-processamento concluído e o Slack está configurado; Quando o app finaliza o resumo; Então o resumo é enviado para o canal ou DM configurado no Slack; E o resumo inclui: data/hora e duração da reunião, lista de cards discutidos com as principais informações por card, blockers identificados e próximos passos; E o app exibe confirmação de envio na interface.

- **Cenário 2 — Token do Slack Inválido:** Dado que o token do Slack configurado é inválido; Quando o app tenta enviar o resumo; Então exibe alerta específico: "Não foi possível enviar ao Slack — verifique o token nas Settings"; E salva o resumo localmente com status "Pendente de envio Slack".

- **Cenário 3 — Slack Não Configurado:** Dado que o token do Slack não foi configurado; Quando o pós-processamento é concluído; Então o envio por Slack é ignorado silenciosamente (sem erro ou aviso); E o resumo ainda é gerado e salvo localmente.

**Regras de Negócio:** RN-024: O resumo enviado ao Slack é gerado pela IA com base na transcrição completa — não é a transcrição literal. RN-025: O canal ou DM de destino é configurado uma única vez nas settings; não é perguntado a cada sessão.

**Edge Cases Críticos:**
- Comportamento quando o canal Slack foi arquivado ou o bot foi removido: notificar com mensagem de erro específica.
- Comportamento quando a API Slack retorna rate limit (429): aguardar e retentar uma vez após 60 segundos.

**Requisitos Relacionados:** RF-012, RF-013

---

### US-012 — Envio de Resumo por Email (Opcional)

**Persona:** Carlos Mendes | **Módulo:** Notificações | **Prioridade:** Could Have | **Complexidade:** P — ≤2 dias | **Dependências:** US-011

**Narrativa:** Como Carlos, eu quero receber o resumo da reunião por email quando não puder acompanhar o Slack para que eu possa consultar o que foi decidido de onde estiver.

**Critérios de Aceite:**

- **Cenário 1 — Happy Path:** Dado que o SMTP e o endereço de destino estão configurados; Quando o pós-processamento é concluído; Então o app envia o resumo por email para o endereço configurado; E o assunto do email segue o padrão: "Daily Scribe — Reunião DD/MM/AAAA HH:MM".

- **Cenário 2 — SMTP Não Configurado:** Dado que as configurações SMTP não foram preenchidas; Quando o pós-processamento é concluído; Então o envio por email é ignorado silenciosamente (sem erro ou aviso).

- **Cenário 3 — Falha no Envio por SMTP:** Dado que o SMTP está configurado mas ocorre falha; Quando o app tenta enviar; Então exibe alerta com a mensagem de erro retornada pelo servidor SMTP; E salva o email como "Pendente" para retentativa manual.

**Regras de Negócio:** RN-026: O envio por email é totalmente opcional — a não configuração não gera nenhum erro ou aviso. RN-027: O conteúdo do email é idêntico ao resumo enviado no Slack.

**Edge Cases Críticos:**
- Comportamento quando o SMTP requer autenticação e as credenciais estão erradas: exibir mensagem de erro específica com instrução de correção.

**Requisitos Relacionados:** RF-012, RF-013

---

### MODULE: Sessões

---

### US-013 — Salvar Sessão Localmente

**Persona:** Lucas Ferreira | **Módulo:** Sessões | **Prioridade:** Must Have | **Complexidade:** P — ≤2 dias | **Dependências:** US-002

**Narrativa:** Como Lucas, eu quero que cada sessão seja salva automaticamente no app para que eu possa consultar transcrições e ações de reuniões passadas quando precisar resgatar algum contexto.

**Critérios de Aceite:**

- **Cenário 1 — Happy Path:** Dado que a sessão foi encerrada e o pós-processamento concluído; Quando o app finaliza o processamento; Então a sessão é salva automaticamente no SQLite local com: data/hora, duração, transcrição completa, cards identificados, registros enviados e status de cada registro (enviado / pendente / descartado).

- **Cenário 2 — Falha de Escrita no SQLite:** Dado que ocorre um erro de escrita no SQLite; Quando o app tenta salvar a sessão; Então o app exibe um alerta com a mensagem de erro; E não silencia a falha.

**Regras de Negócio:** RN-028: A sessão é salva automaticamente — sem necessidade de ação do usuário. RN-029: O banco de dados SQLite é armazenado na pasta de dados do app no diretório de usuário do macOS (`~/Library/Application Support/DailyScribe/`).

**Edge Cases Críticos:**
- Comportamento quando o banco de dados está corrompido: tentar recriar o banco e notificar o usuário sobre a perda do histórico anterior.

**Requisitos Relacionados:** RF-014

---

### US-014 — Consultar Histórico de Sessões

**Persona:** Lucas Ferreira | **Módulo:** Sessões | **Prioridade:** Should Have | **Complexidade:** P — ≤2 dias | **Dependências:** US-013

**Narrativa:** Como Lucas, eu quero visualizar o histórico de sessões anteriores no app para que eu possa recuperar informações de reuniões passadas sem precisar recorrer ao Businessmap ou ao Slack.

**Critérios de Aceite:**

- **Cenário 1 — Happy Path:** Dado que existem sessões salvas no banco local; Quando Lucas acessa a seção "Histórico" no app; Então a lista de sessões é exibida em ordem cronológica decrescente; E cada item exibe: data/hora, duração e número de cards atualizados.

- **Cenário 2 — Detalhe de Sessão:** Dado que Lucas clica em uma sessão no histórico; Quando a sessão é aberta; Então exibe: transcrição completa, cards identificados com os registros enviados e status de sincronização de cada um.

- **Cenário 3 — Histórico Vazio:** Dado que nenhuma sessão foi salva ainda; Quando Lucas acessa a seção "Histórico"; Então exibe estado vazio: "Nenhuma sessão registrada ainda. Inicie sua primeira sessão para começar."

**Regras de Negócio:** RN-030: O histórico é exibido localmente — sem sincronização com servidores externos.

**Edge Cases Críticos:**
- Comportamento quando o banco SQLite tem muitas sessões (100+): paginar a lista, não carregar tudo de uma vez em memória.

**Requisitos Relacionados:** RF-014, RF-015

---

### US-015 — Reenviar Registros Pendentes

**Persona:** Lucas Ferreira | **Módulo:** Sessões | **Prioridade:** Should Have | **Complexidade:** P — ≤2 dias | **Dependências:** US-013, US-007

**Narrativa:** Como Lucas, eu quero reenviar para o Businessmap os registros que ficaram pendentes a partir do histórico de sessões para que nenhuma informação importante se perca definitivamente por falha técnica.

**Critérios de Aceite:**

- **Cenário 1 — Happy Path:** Dado que uma sessão no histórico tem registros com status "Pendente de sincronização"; Quando Lucas clica em "Reenviar pendentes" na sessão; Então o app tenta reenviar todos os registros pendentes para o Businessmap; E atualiza o status para "Enviado" nos que tiveram sucesso; E mantém "Pendente" nos que falharam, exibindo a mensagem de erro específica.

- **Cenário 2 — Sem Pendências:** Dado que a sessão não tem registros pendentes; Quando Lucas acessa a sessão no histórico; Então a opção "Reenviar pendentes" não é exibida (ou está desabilitada com tooltip explicativo).

**Regras de Negócio:** RN-031: Ao reenviar, o app verifica duplicatas no Businessmap antes de registrar novamente para garantir idempotência.

**Requisitos Relacionados:** RF-009, RF-010, RF-014

---

### US-018 — Excluir Sessão do Histórico

**Persona:** Lucas Ferreira | **Módulo:** Sessões | **Prioridade:** Should Have | **Complexidade:** P — ≤2 dias | **Dependências:** US-013, US-014

**Narrativa:** Como Lucas, eu quero excluir sessões do histórico local para que eu possa remover reuniões com conteúdo sensível ou irrelevante e manter o histórico organizado.

**Critérios de Aceite:**

- **Cenário 1 — Excluir Sessão Individual:** Dado que o histórico exibe uma sessão salva; Quando Lucas clica em "Excluir" na sessão; Então o app exibe confirmação: "Excluir esta sessão? Todos os dados (transcrição, cards e registros) serão removidos permanentemente."; E ao confirmar, a sessão é removida do SQLite e desaparece do histórico imediatamente.

- **Cenário 2 — Excluir Sessões Antigas em Lote:** Dado que Lucas acessa as Settings; Quando seleciona "Excluir sessões anteriores a [data]"; Então o app exibe quantas sessões serão afetadas e pede confirmação; E ao confirmar, as sessões selecionadas são removidas do SQLite.

- **Cenário 3 — Cancelar Exclusão:** Dado que a confirmação de exclusão está exibida; Quando Lucas clica em "Cancelar"; Então nenhuma sessão é excluída e o histórico permanece inalterado.

**Regras de Negócio:** RN-037: A exclusão de sessão é permanente e irreversível — não há lixeira ou desfazer. RN-038: Registros com status "Enviado" no Businessmap não são afetados pela exclusão local — apenas os dados locais são removidos.

**Requisitos Relacionados:** RF-014, RF-015

---

### MODULE: Settings

---

### US-016a — Configurar Chave da Gemini API

**Persona:** Lucas Ferreira | **Módulo:** Settings | **Prioridade:** Must Have | **Complexidade:** P — ≤2 dias | **Dependências:** Nenhuma

**Narrativa:** Como Lucas, eu quero configurar a chave da Gemini API nas settings do app para que o app possa transcrever e analisar as reuniões usando minha própria cota de API.

**Critérios de Aceite:**

- **Cenário 1 — Happy Path:** Dado que Lucas acessa a tela de Settings; Quando preenche e salva a chave da Gemini API; Então o app realiza um teste de conectividade com a Gemini API; E se bem-sucedido, armazena a chave no Keychain nativo do macOS; E o campo exibe apenas os últimos 4 caracteres ("…ABCD"); E o app confirma: "Chave Gemini salva com sucesso".

- **Cenário 2 — Chave Inválida:** Dado que Lucas insere uma chave da Gemini API inválida; Quando clica em "Salvar"; Então o app exibe: "Chave Gemini inválida — verifique e tente novamente"; E não salva a chave inválida no Keychain.

- **Cenário 3 — Remoção de Chave:** Dado que Lucas quer remover a chave Gemini configurada; Quando clica em "Remover"; Então uma confirmação é exibida: "Remover a chave Gemini desativará a transcrição. Confirmar?"; E ao confirmar, a chave é removida do Keychain e o campo fica em branco.

**Regras de Negócio:** RN-032 (ver RNF-SEC-001). RN-033: Somente a chave da Gemini API é obrigatória para o funcionamento mínimo. RN-034: Os campos de chave exibem apenas os últimos 4 caracteres após salvos ("…ABCD").

**Edge Cases Críticos:**
- Comportamento quando o Keychain do macOS está bloqueado: notificar que a chave não pode ser salva até o desbloqueio.
- Comportamento quando o app é reinstalado: as chaves permanecem no Keychain e são recuperadas automaticamente.

**Requisitos Relacionados:** RF-016

---

### US-016b — Configurar Token e URL do Businessmap

**Persona:** Lucas Ferreira | **Módulo:** Settings | **Prioridade:** Must Have | **Complexidade:** P — ≤2 dias | **Dependências:** Nenhuma

**Narrativa:** Como Lucas, eu quero configurar o token e a URL da instância do Businessmap nas settings do app para que o app possa registrar evidências e comentários nos cards corretos da minha organização.

**Critérios de Aceite:**

- **Cenário 1 — Happy Path:** Dado que Lucas acessa a tela de Settings; Quando preenche a URL da instância (ex: `https://empresa.businessmap.io`) e o token do Businessmap e clica em "Salvar"; Então o app valida o formato da URL e testa o token via Businessmap API; E se bem-sucedido, armazena ambos no Keychain nativo do macOS; E os campos exibem a URL completa e o token mascarado ("…ABCD"); E o app confirma: "Businessmap configurado com sucesso".

- **Cenário 2 — Token Inválido:** Dado que Lucas insere um token do Businessmap inválido; Quando clica em "Salvar"; Então o app exibe: "Token do Businessmap inválido — verifique e tente novamente"; E não salva o token inválido no Keychain.

- **Cenário 3 — URL Inválida:** Dado que Lucas insere uma URL de instância com formato inválido; Quando clica em "Salvar"; Então o app exibe: "URL inválida — use o formato https://empresa.businessmap.io"; E não salva nem URL nem token até que ambos sejam válidos.

- **Cenário 4 — Remoção:** Dado que Lucas quer remover a configuração do Businessmap; Quando clica em "Remover"; Então uma confirmação é exibida: "Remover desativará o registro automático no Businessmap. Confirmar?"; E ao confirmar, token e URL são removidos do Keychain.

**Regras de Negócio:** RN-032 (ver RNF-SEC-001). RN-033: Token e URL do Businessmap são opcionais.

**Requisitos Relacionados:** RF-016

---

### US-016c — Configurar Token do Slack e SMTP

**Persona:** Lucas Ferreira | **Módulo:** Settings | **Prioridade:** Should Have | **Complexidade:** P — ≤2 dias | **Dependências:** Nenhuma

**Narrativa:** Como Lucas, eu quero configurar as credenciais do Slack e do email SMTP nas settings do app para que os resumos das reuniões sejam enviados automaticamente para os canais certos ao final de cada sessão.

**Critérios de Aceite:**

- **Cenário 1 — Configurar Token do Slack:** Dado que Lucas acessa a tela de Settings; Quando preenche o token do Slack e o canal de destino e clica em "Salvar"; Então o app valida que o bot Slack tem acesso ao canal informado; E se válido, armazena o token no Keychain e o canal nas preferências; E confirma: "Slack configurado — resumos serão enviados para #canal".

- **Cenário 2 — Canal Inválido ou Bot sem Acesso:** Dado que Lucas informa um canal ao qual o bot não tem acesso; Quando clica em "Salvar"; Então o app exibe: "Bot sem acesso ao canal informado — adicione o bot ao canal e tente novamente"; E não salva a configuração.

- **Cenário 3 — Configurar SMTP:** Dado que Lucas acessa a tela de Settings e preenche host SMTP, porta, usuário, senha e email de destino; Quando clica em "Salvar"; Então o app testa a conexão SMTP com as credenciais fornecidas; E se bem-sucedido, armazena as credenciais no Keychain e confirma: "Email configurado com sucesso".

- **Cenário 4 — Credenciais SMTP Inválidas:** Dado que Lucas insere credenciais SMTP incorretas; Quando clica em "Salvar"; Então o app exibe a mensagem de erro retornada pelo servidor SMTP; E não salva as credenciais inválidas.

**Regras de Negócio:** RN-032 (ver RNF-SEC-001). RN-033: Token Slack e configurações SMTP são totalmente opcionais.

**Requisitos Relacionados:** RF-012, RF-013, RF-016

---

### US-017 — Configurar Preferências de Comportamento

**Persona:** Lucas Ferreira | **Módulo:** Settings | **Prioridade:** Must Have | **Complexidade:** P — ≤2 dias | **Dependências:** Nenhuma

**Narrativa:** Como Lucas, eu quero configurar o comportamento do app (modo automático vs. com revisão, sugestões durante a reunião, canal Slack) para que o app se adapte ao meu fluxo de trabalho sem exigir ajustes a cada sessão.

**Critérios de Aceite:**

- **Cenário 1 — Alterar Modo de Registro:** Dado que Lucas acessa as Settings; Quando altera a opção "Modo de registro" entre "Automático" e "Com revisão"; Então a alteração é salva imediatamente; E um tooltip explica a diferença entre os modos; E a nova configuração é aplicada na próxima sessão.

- **Cenário 2 — Ativar/Desativar Sugestões Proativas:** Dado que Lucas acessa as Settings; Quando alterna o toggle "Sugestões durante a reunião"; Então a preferência é salva imediatamente; E na próxima sessão o comportamento reflete a configuração atualizada.

- **Cenário 3 — Configurar Canal Slack:** Dado que Lucas acessa as Settings com o token Slack já configurado; Quando preenche o campo "Canal ou DM" com "#daily-reports"; Então o app valida que o bot tem acesso ao canal; E confirma: "Canal validado e salvo".

**Regras de Negócio:** RN-035: Todas as preferências são aplicadas a partir da próxima sessão — sessões em andamento não são afetadas. RN-036: O modo padrão ao instalar o app é "Com revisão" — mais conservador, evita registros não desejados na primeira utilização.

**Requisitos Relacionados:** RF-016, RF-017

---

### US-019 — Configuração Guiada no Primeiro Acesso

**Persona:** Lucas Ferreira | **Módulo:** Settings | **Prioridade:** Must Have | **Complexidade:** P — ≤2 dias | **Dependências:** US-016a

**Narrativa:** Como Lucas, eu quero ser guiado pela configuração inicial do app na primeira vez que o abro para que eu saiba exatamente o que preciso configurar e onde obter cada credencial.

**Critérios de Aceite:**

- **Cenário 1 — Primeiro Acesso sem Configurações:** Dado que nenhuma chave de API foi configurada e o app é aberto pela primeira vez; Quando a tela principal é exibida; Então o app exibe um wizard de configuração inicial com 3 passos: (1) Gemini API — obrigatória, com link direto para `https://aistudio.google.com/apikey`; (2) Businessmap — opcional mas recomendado; (3) Slack/Email — opcionais; E cada passo inclui campo de entrada com validação em tempo real.

- **Cenário 2 — Pular Configuração Opcional:** Dado que Lucas está no passo de configuração do Businessmap ou Slack/Email; Quando clica em "Pular por agora"; Então o wizard avança para o próximo passo sem salvar nada para aquele serviço; E ao finalizar, o app abre normalmente com as configurações salvas até ali.

- **Cenário 3 — App Reaberto com Configuração Parcial:** Dado que Lucas configurou apenas a chave Gemini e fechou o app sem concluir as integrações opcionais; Quando o app é reaberto; Então o wizard não é exibido novamente; E um banner discreto na tela principal indica quais integrações ainda não estão configuradas, com link direto para Settings.

**Regras de Negócio:** RN-039: O wizard de primeiro acesso é exibido somente uma vez — ao abrir o app sem nenhuma chave configurada. Reabertura com configuração parcial usa o banner, não o wizard.

**Requisitos Relacionados:** RF-016

---

## 6. Regras de Negócio

### 6.1 Operação e Sessão

| ID | Regra |
|----|-------|
| **RNG-001** | Apenas uma sessão de captura pode estar ativa por vez no app. |
| **RNG-002** | Nenhum dado de áudio é enviado ou armazenado fora dos domínios configurados pelo usuário (Gemini API, Businessmap, Slack, SMTP). |
| **RNG-003** | A Gemini API é a única integração obrigatória. Todas as demais são opcionais. |
| **RNG-004** | Uma sessão ativa só pode ser encerrada manualmente pelo usuário — nunca encerrada automaticamente por timeout ou por falha de serviço externo. |
| **RNG-005** | O pós-processamento de uma sessão encerrada deve sempre ser concluído, mesmo que o app seja fechado e reaberto — nunca descartado silenciosamente. |
| **RNG-006** | Nenhum registro de evidência é descartado silenciosamente — toda falha resulta em status "Pendente" e notificação ao usuário. |
| **RNG-007** | O histórico de sessões é armazenado exclusivamente no SQLite local — sem sincronização com servidores externos. |
| **RN-003** | A captura não pode ser iniciada sem que a chave da Gemini API esteja configurada nas settings. |
| **RN-004** | Ao encerrar a sessão, o áudio capturado não é salvo em disco — apenas a transcrição gerada pela Gemini é persistida localmente. |
| **RN-005** | O pós-processamento acontece em background sem bloquear a UI. |
| **RN-006** | A transcrição exibida em tempo real é um rascunho — pode ser refinada no pós-processamento. |
| **RN-007** | Trechos marcados como "[não transcrito]" são incluídos na sessão salva localmente para retentativa no pós-processamento. |
| **RN-008** | O buffer de áudio offline tem limite de 30 minutos (~80–300 MB de RAM dependendo da taxa de amostragem). Se excedido, o app exibe aviso e para de bufferizar novos segmentos sem encerrar a sessão. |
| **RN-009** | O áudio em buffer não é salvo em disco permanentemente — é transcrito e então descartado da memória. |

### 6.2 Identificação e Extração

| ID | Regra |
|----|-------|
| **RN-010** | A identificação por número é case-insensitive e tolera variações: "card 1234", "Card #1234", "cartão 1234", "#1234". |
| **RN-011** | Um mesmo trecho pode ser associado a mais de um card se múltiplos forem mencionados no mesmo contexto. |
| **RN-012** | A identificação por nome usa raciocínio contextual da IA (não pesquisa exata de string). |
| **RN-013** | As categorias de extração são: Impedimento, Decisão, Evidência de Progresso, Próximo Passo e Menção (sem ação). Somente as quatro primeiras geram comentários no Businessmap. |
| **RN-014** | O texto extraído é uma síntese da IA com no máximo 3 parágrafos por categoria por card — nunca a transcrição literal. |

### 6.3 Registro e Idempotência

| ID | Regra |
|----|-------|
| **RN-015** | Todo comentário registrado no Businessmap inclui o prefixo "[Daily Scribe — DD/MM/AAAA HH:MM]" para rastreabilidade. |
| **RN-016** | No modo automático, o registro ocorre sem intervenção do usuário após o pós-processamento. |
| **RN-017** | Registros com status "Pendente de sincronização" podem ser reenviados manualmente a partir do histórico de sessões. |
| **RN-018** | No modo de revisão, nenhum dado é enviado ao Businessmap sem confirmação explícita do usuário. |
| **RN-019** | A tela de revisão também é acessível a partir do histórico de sessões para reprocessar pendências anteriores. |
| **RN-031** | Ao reenviar registros pendentes, o app verifica duplicatas no Businessmap antes de registrar novamente para garantir idempotência (via hash SHA-256: texto extraído + card ID + session UUID). |

### 6.4 Interface e Visibilidade

| ID | Regra |
|----|-------|
| **RN-001** | Todas as janelas do app são invisíveis durante screen sharing. Ver RNF-USAB-001 para especificação técnica completa. |
| **RN-020** | Sugestões proativas são não-bloqueantes — nunca interrompem a UI nem exigem ação imediata do usuário. |
| **RN-021** | Máximo de 1 sugestão visível por vez; sugestões excedentes são enfileiradas (máximo 5 na fila; mais antigas descartadas além do limite). |
| **RN-022** | Sugestões não aparecem durante screen sharing. |
| **RN-022b** | Sugestões proativas são disparadas apenas para "Impedimento" ou "Decisão"; as categorias "Evidência de Progresso", "Próximo Passo" e "Menção (sem ação)" não disparam sugestões em tempo real — são processadas apenas no pós-processamento. |

### 6.5 Análise Sob Demanda

| ID | Regra |
|----|-------|
| **RN-023** | A janela de contexto para análise sob demanda é configurável nas settings (padrão: últimos 5 minutos). |

### 6.6 Notificações

| ID | Regra |
|----|-------|
| **RN-024** | O resumo enviado ao Slack é gerado pela IA com base na transcrição completa — não é a transcrição literal. |
| **RN-025** | O canal ou DM de destino é configurado uma única vez nas settings; não é perguntado a cada sessão. |
| **RN-026** | O envio por email é totalmente opcional — a não configuração não gera nenhum erro ou aviso. |
| **RN-027** | O conteúdo do email é idêntico ao resumo enviado no Slack. |

### 6.7 Persistência Local

| ID | Regra |
|----|-------|
| **RN-028** | A sessão é salva automaticamente após o pós-processamento — sem necessidade de ação do usuário. |
| **RN-029** | O banco de dados SQLite é armazenado em `~/Library/Application Support/DailyScribe/`. |
| **RN-030** | O histórico é exibido localmente — sem sincronização com servidores externos. |
| **RN-037** | A exclusão de sessão é permanente e irreversível — não há lixeira ou desfazer. |
| **RN-038** | Registros com status "Enviado" no Businessmap não são afetados pela exclusão local — apenas os dados locais são removidos. |

### 6.8 Settings e Credenciais

| ID | Regra |
|----|-------|
| **RN-032** | 100% das credenciais são armazenadas via macOS Keychain Services (ver RNF-SEC-001). Nenhuma chave é salva em texto plano em arquivos, SQLite ou memória persistente. |
| **RN-033** | Somente a chave da Gemini API é obrigatória para o funcionamento mínimo. Businessmap, Slack e SMTP são opcionais. |
| **RN-034** | Os campos de credencial exibem apenas os últimos 4 caracteres após salvos ("…ABCD"). |
| **RN-035** | Todas as preferências são aplicadas a partir da próxima sessão — sessões em andamento não são afetadas. |
| **RN-036** | O modo padrão ao instalar o app é "Com revisão" — mais conservador, evita registros não desejados na primeira utilização. |
| **RN-039** | O wizard de primeiro acesso é exibido somente uma vez — ao abrir o app sem nenhuma chave configurada. Reabertura com configuração parcial usa o banner, não o wizard. |

### 6.9 Tabela de Permissões e Hierarquia de Integrações

| Integração | Obrigatoriedade | Sem ela, o que acontece? |
|-----------|-----------------|-------------------------|
| **Gemini API** | **OBRIGATÓRIO** | App não funciona: captura, transcrição, análise e sugestões ficam bloqueadas. |
| **Businessmap** | Opcional | Transcrição e resumos funcionam normalmente. Nenhum card é atualizado. Registros salvos localmente como "Pendente" até configurar. |
| **Slack** | Opcional | Tudo funciona. Resumo salvo localmente. Nenhuma notificação enviada para a equipe. |
| **SMTP/Email** | Opcional | Tudo funciona. Nenhum email enviado. Sem erro ou aviso. |

---

## 7. Requisitos Funcionais

### Módulo: Captura

**RF-001 — Captura de Áudio em Nível de Sistema**
- **User Stories:** US-001, US-002
- **Prioridade:** Must Have
- **Descrição:** O app captura o áudio de saída do sistema operacional (não apenas o microfone). A captura é invisível durante screen sharing conforme RNF-USAB-001.
- **Fluxo de sucesso:** Indicador "Gravando" e timer ativos após início.
- **Falha de permissão:** Mensagem com instrução para Ajustes de Sistema > Privacidade e Segurança > Microfone.
- **Estado inicial da UI:** Botão "Iniciar Sessão" habilitado; botão "Encerrar Sessão" desabilitado.

**RF-002 — Controle de Sessão: Iniciar e Encerrar**
- **User Stories:** US-001, US-002
- **Prioridade:** Must Have
- **Descrição:** Controles de início e encerramento de sessão com validações: não pode iniciar se sessão já ativa; não pode encerrar sessão inativa; não pode iniciar sem chave Gemini configurada.
- **Sucesso ao iniciar:** Status "Gravando", timer iniciado.
- **Sucesso ao encerrar:** Status "Processando…" com etapas visíveis; pós-processamento em background.
- **Falha sem chave:** Mensagem com link direto para Settings.

**RF-003 — Modo Offline com Buffer de Áudio**
- **User Stories:** US-004b, US-004c
- **Prioridade:** Must Have
- **Descrição:** Buffer máximo de 30 minutos em RAM. Ao atingir o limite: exibir aviso e parar de bufferizar (não encerrar a sessão). Em modo online: transcrição em ≤3s. Em modo offline: indicador visual "capturando em buffer". No retorno da API: transcrição em batch em ordem cronológica.

---

### Módulo: Transcrição

**RF-004 — Transcrição em Tempo Real via Gemini API**
- **User Stories:** US-003, US-004a, US-004b, US-004c
- **Prioridade:** Must Have
- **Descrição:** Segmentos de áudio de até 5 segundos são enviados continuamente à Gemini API. Latência máxima aceitável: 3 segundos do envio do segmento até exibição na UI. Idioma: auto-detect com fallback PT-BR (configurável via RF-017).
- **Sucesso:** Texto em scroll em tempo real.
- **Falha 5xx:** Backoff exponencial 1s/2s/4s; após 3 falhas: marcação "[não transcrito]" em cor diferenciada.
- **Silêncio:** Status "Gravando" mantido sem erro.

**RF-005 — Gestão de Trechos Não Transcritos**
- **User Stories:** US-003, US-004a
- **Prioridade:** Must Have
- **Descrição:** Trechos que falharam na transcrição são marcados como "[não transcrito]" em cor diferenciada na interface. A sessão é salva com status "falha de transcrição" para cada trecho afetado, incluindo timestamp e número de retentativas realizadas.

---

### Módulo: Análise

**RF-006 — Identificação de Cards do Businessmap**
- **User Stories:** US-005, US-006
- **Prioridade:** Must Have
- **Descrição:** Padrões de identificação aceitos: "card [N]", "#[N]", "cartão [N]" (case-insensitive). Três níveis de confiança: alta = número exato; média = nome com correspondência única; baixa = nome com múltiplos candidatos.
- **Sucesso por número:** Confiança alta, card identificado.
- **Sucesso por nome:** Confiança indicada com badge.
- **Falha:** Marcação "Card não identificado — revisar manualmente".
- **Falha da API Businessmap:** Identificação adiada para retentativa ao final do pós-processamento.

**RF-007 — Extração e Categorização de Informações por Card**
- **User Stories:** US-005, US-006, US-007
- **Prioridade:** Must Have
- **Descrição:** Cinco categorias de extração: Impedimento, Decisão, Evidência de Progresso, Próximo Passo, Menção (sem ação). Textos gerados no idioma detectado (fallback PT-BR). Máximo 3 parágrafos por categoria por card.
- **Sucesso:** Registro estruturado pronto para envio ao Businessmap.
- **Ambiguidade:** Rascunho marcado para revisão humana.
- **Menção sem ação:** Nenhum comentário gerado no Businessmap.

---

### Módulo: Registro

**RF-008 — Registro de Comentários/Evidências no Businessmap**
- **User Stories:** US-007, US-008
- **Prioridade:** Must Have
- **Descrição:** Todo comentário inclui o prefixo "[Daily Scribe — DD/MM/AAAA HH:MM]". Idempotência via hash SHA-256 (texto extraído + card ID + session UUID), armazenado no SQLite e verificado antes de cada envio. Um comentário consolidado por card por sessão, agregando todas as categorias presentes.
- **Sucesso:** Status "Enviado".
- **Falha 4xx:** Alerta ao usuário + status "Pendente".
- **Falha 5xx:** Retry 3x com intervalo de 5s; após esgotar: status "Pendente".
- **Card arquivado:** Notificar usuário; não registrar.

**RF-009 — Tela de Revisão Pré-Envio**
- **User Stories:** US-008
- **Prioridade:** Should Have
- **Descrição:** Exibida quando o modo "Com revisão" está ativo. Registros agrupados por card. Ações por registro: Confirmar / Editar / Descartar. Envio parcial permitido. Fechamento sem ação = status "Pendente de revisão" para todos os registros não confirmados.

**RF-010 — Reenvio de Registros Pendentes**
- **User Stories:** US-015
- **Prioridade:** Should Have
- **Descrição:** Acessível a partir do histórico de sessões. Verificação de idempotência antes de cada reenvio. Sucesso: status atualizado para "Enviado". Falha: status mantido como "Pendente" com mensagem de erro detalhada.

---

### Módulo: Sugestões

**RF-011 — Sugestões da IA Durante a Reunião**
- **User Stories:** US-009, US-010
- **Prioridade:** Should Have
- **Descrição:** Toasts não-bloqueantes com auto-dismiss de 10 segundos. Invisíveis durante screen sharing (mesmo mecanismo de RNF-USAB-001). Análise sob demanda com janela de contexto configurável (padrão: 5 minutos). Apenas categorias "Impedimento" e "Decisão" disparam sugestões em tempo real.
- **API indisponível:** Sugestões suprimidas silenciosamente; captura continua.
- **Análise sob demanda com API indisponível:** Mensagem de erro específica sem interromper a captura.

---

### Módulo: Notificações

**RF-012 — Envio de Resumo por Slack**
- **User Stories:** US-011, US-016c
- **Prioridade:** Must Have
- **Descrição:** Quando token Slack configurado. Idioma do resumo conforme configuração de RF-017.
- **Sucesso:** Confirmação de envio na UI.
- **Falha de token:** Alerta + status "Pendente envio Slack".
- **Não configurado:** Ignorado silenciosamente; resumo salvo localmente.

**RF-013 — Envio de Resumo por Email SMTP**
- **User Stories:** US-012, US-016c
- **Prioridade:** Could Have
- **Descrição:** Assunto padronizado: "Daily Scribe — Reunião DD/MM/AAAA HH:MM". Conteúdo idêntico ao resumo Slack.
- **Sucesso:** Confirmação de envio na UI.
- **Falha SMTP:** Alerta com mensagem de erro + status "Pendente".
- **Não configurado:** Ignorado silenciosamente.

---

### Módulo: Sessões

**RF-014 — Persistência Local de Sessões (SQLite)**
- **User Stories:** US-013, US-014, US-015, US-018
- **Prioridade:** Must Have
- **Descrição:** Auto-save após conclusão do pós-processamento. Dados armazenados: transcrição completa, cards identificados, registros gerados, status de cada registro (enviado / pendente / descartado), data/hora e duração da sessão.
- **Sucesso:** Sessão disponível no histórico imediatamente.
- **Falha de escrita:** Alerta não silencioso ao usuário.

**RF-015 — Visualização do Histórico de Sessões**
- **User Stories:** US-014, US-015, US-018
- **Prioridade:** Should Have
- **Descrição:** Lista cronológica paginada em ordem decrescente. Cada item: data/hora, duração, número de cards atualizados. Detalhe: transcrição completa + cards + status de sincronização de cada registro. Empty state: mensagem explicativa.

---

### Módulo: Settings

**RF-016 — Gerenciamento de Chaves de API**
- **User Stories:** US-016a, US-016b, US-016c, US-019
- **Prioridade:** Must Have
- **Descrição:** Gemini API obrigatória (teste de conectividade ao salvar). Businessmap + URL opcionais (validados em conjunto). Slack opcional. SMTP opcional. 100% das credenciais armazenadas no Keychain. Mascaramento "…ABCD" em todos os campos após salvar.
- **Salvar credencial válida:** Armazenada no Keychain; confirmação exibida.
- **Salvar credencial inválida:** Mensagem de erro específica; nada salvo.
- **Remover credencial:** Confirmação exibida; serviço desativado após confirmação.

**RF-017 — Preferências de Comportamento do App**
- **User Stories:** US-017
- **Prioridade:** Must Have
- **Descrição:** Configurações persistentes:
  - Modo de registro: Automático / Com revisão (padrão: Com revisão)
  - Sugestões proativas: on/off (padrão: on)
  - Canal/DM do Slack de destino
  - Janela de análise sob demanda em minutos (padrão: 5)
  - Idioma dos outputs da IA (padrão: auto-detect, fallback PT-BR)
  - Todas as alterações salvas imediatamente e aplicadas na próxima sessão.

---

## 8. Requisitos Não Funcionais

### Categoria: Segurança (SEC)

**RNF-SEC-001 — Armazenamento de Credenciais**
- **Descrição:** 100% das chaves e tokens (Gemini, Businessmap, Slack, SMTP) são armazenados exclusivamente via macOS Keychain Services. Nenhuma chave pode ser salva em texto plano em arquivos de configuração, no banco SQLite ou em memória persistente.
- **Métrica:** 100% das chaves via Keychain; nenhuma chave legível em arquivos locais ou no SQLite.
- **Verificação:** Auditoria de código; inspeção dos arquivos de configuração e do banco SQLite em tempo de execução.

**RNF-SEC-002 — Privacidade dos Dados de Reunião**
- **Descrição:** Zero requisições para domínios fora dos configurados explicitamente pelo usuário. Nenhuma telemetria, analytics ou log remoto de qualquer natureza.
- **Métrica:** Zero requisições para domínios externos fora do conjunto configurado pelo usuário.
- **Verificação:** Inspeção de tráfego de rede com Charles Proxy ou Little Snitch durante uso completo do app.

**RNF-SEC-003 — Sanitização de Inputs nas Settings**
- **Descrição:** Todos os campos de entrada nas Settings são sanitizados antes de serem armazenados ou usados em chamadas de sistema ou de API. Prevenção de injeção em chamadas ao sistema operacional, ao Keychain e às APIs externas.
- **Métrica:** Nenhum input utilizado diretamente sem sanitização prévia.
- **Verificação:** Revisão de código; testes com inputs contendo caracteres especiais, strings de injeção e payloads de shell.

---

### Categoria: Performance (PERF)

**RNF-PERF-001 — Latência da Transcrição**
- **Descrição:** 90% dos segmentos de áudio transcritos em ≤3 segundos, medidos desde o envio do segmento à Gemini API até a exibição do texto na interface, em condições normais de rede (>10 Mbps, latência <100ms para a Gemini API).
- **Verificação:** Testes com segmentos sintéticos de áudio; cronometragem da chamada API até atualização da UI.

**RNF-PERF-002 — Pós-Processamento**
- **Descrição:** Pós-processamento de uma reunião de 1 hora deve ser concluído em ≤3 minutos em hardware Apple Silicon M1+, utilizando chamadas paralelas à Gemini API.
- **Verificação:** Testes com transcrições de duração conhecida (30min, 60min, 120min); medição do tempo de início ao recebimento da notificação de conclusão; validação de paralelismo nas chamadas à API.

**RNF-PERF-003 — Startup do App**
- **Descrição:** Cold start do app em ≤5 segundos em macOS 14+, tanto em Apple Silicon M1 quanto em Intel Core i5.
- **Verificação:** Medição com cronômetro em cold start nos dois tipos de hardware-alvo em macOS 14.

---

### Categoria: Usabilidade (USAB)

**RNF-USAB-001 — Invisibilidade durante Screen Sharing**
- **Descrição:** Todas as janelas do app (janela principal e overlays de sugestão) devem ser completamente invisíveis para outros participantes durante screen sharing. Implementação via `setContentProtection(true)` na API do Electron BrowserWindow, que aplica `NSWindow.sharingType = .none` no macOS.
- **Métrica:** 100% das janelas invisíveis em macOS 13, 14 e 15.
- **Verificação:** Teste manual com Google Meet em modo de screen sharing nos três sistemas operacionais; confirmação visual via segunda máquina ou gravação de tela pelo participante receptor.

**RNF-USAB-002 — Footprint Visual Mínimo**
- **Descrição:** O overlay de sugestão proativa deve ter no máximo 400px de largura e não deve cobrir mais de 15% da área total da tela. Posição configurável pelo usuário.
- **Verificação:** Inspeção visual em resolução 1440×900 (MacBook Pro 13") e 2560×1600 (MacBook Pro 16").

**RNF-USAB-003 — Operação em Background**
- **Descrição:** O pós-processamento deve continuar e uma notificação nativa do macOS deve ser emitida mesmo com a janela principal fechada.
- **Verificação:** Teste manual: fechar a janela principal durante o processamento e aguardar a notificação nativa do sistema.

---

### Categoria: Integrações (INT)

**RNF-INT-001 — Resiliência Gemini API**
- **Descrição:** Backoff exponencial (1s, 2s, 4s) para falhas transitórias; modo offline com buffer de 30 minutos para indisponibilidade prolongada. Nenhuma falha resulta em perda silenciosa de conteúdo.
- **Verificação:** Mocks de respostas 5xx da Gemini API; validação de ativação do buffer e comportamento de retentativa.

**RNF-INT-002 — Resiliência Businessmap API**
- **Descrição:** Retry de 3 tentativas com intervalo de 5 segundos entre elas. Quando todas falharem: salvar como "Pendente de sincronização". Nenhum registro descartado silenciosamente.
- **Verificação:** Mocks de respostas 5xx da Businessmap API; verificação de status "Pendente" no SQLite após esgotar tentativas.

**RNF-INT-003 — Resiliência Slack API**
- **Descrição:** Falha no envio ao Slack não deve bloquear nem atrasar o registro no Businessmap nem o salvamento local da sessão. Os módulos de notificação e de registro operam de forma independente.
- **Verificação:** Testes com token Slack inválido; validação do fluxo completo de registro no Businessmap e salvamento local ocorrendo normalmente.

---

### Categoria: Compatibilidade (COMPAT)

**RNF-COMPAT-001 — macOS Apple Silicon**
- **Descrição:** O app deve ser distribuído como Universal Binary e executar nativamente em arquitetura arm64 em processadores Apple M1, M2 e M3+, sem necessidade de Rosetta.
- **Verificação:** Build `darwin-arm64`; instalação e execução em hardware Apple Silicon confirmando ausência de Rosetta.

**RNF-COMPAT-002 — macOS Intel**
- **Descrição:** O app deve executar sem degradação de performance em Intel Core i5+ com macOS 13+. Latência de transcrição deve estar dentro dos limites definidos em RNF-PERF-001.
- **Verificação:** Build `darwin-x64`; teste em Mac com processador Intel rodando macOS 13+.

---

> **Nota para Tech Decisions (Etapa 05):** Os RNFs desta seção — especialmente RNF-PERF-001/002 (latência e pós-processamento), RNF-SEC-001 (Keychain) e RNF-USAB-001 (invisibilidade em screen sharing) — devem ser revisitados e detalhados tecnicamente na Spec (Etapa 06).

---

## 9. Métricas de Sucesso

### Adoção

| Métrica | Meta | Período | Medição |
|---------|------|---------|---------|
| DAU (Daily Active Users) | ≥5 de ~10 pessoas | Final do mês 1 | Contagem de sessões iniciadas por dia por usuário no SQLite local |
| WAU (Weekly Active Users) | ≥8 de ~10 pessoas | Final do mês 2 | Contagem de usuários com ≥1 sessão por semana |
| Sessões por semana por usuário ativo | ≥3 sessões/semana | Mês 2 | Correlaciona com frequência de dailies; medido no SQLite local |

### Engajamento

| Métrica | Meta | Período | Medição |
|---------|------|---------|---------|
| Cards atualizados por sessão | ≥2 cards com status "Enviado" | Contínuo | Cards com ≥1 registro "Enviado" por sessão no SQLite |
| % sessões com ≥1 registro enviado | ≥70% | Mês 1 | Sessões com pelo menos 1 registro com status "Enviado" / total de sessões |

### Qualidade da IA

| Métrica | Meta | Período | Medição |
|---------|------|---------|---------|
| % registros confirmados sem edição (modo revisão) | ≥60% (mês 1), ≥75% (mês 3) | Mês 1 e 3 | Registros confirmados sem alteração / total de registros revisados |
| % segmentos "[não transcrito]" por sessão | <5% dos segmentos | Contínuo | Contagem de segmentos marcados como "[não transcrito]" / total de segmentos por sessão no SQLite |

### Confiabilidade

| Métrica | Meta | Período | Medição |
|---------|------|---------|---------|
| Taxa de conclusão do pós-processamento | ≥95% | Contínuo | Sessões com pós-processamento concluído sem erro fatal / total de sessões encerradas |
| % registros pendentes resolvidos em 24h | ≥80% | Contínuo | Registros que saem de "Pendente" para "Enviado" em ≤24h / total de registros com status "Pendente" |

### Tempo para Valor (Time-to-Value)

| Métrica | Meta | Período | Medição |
|---------|------|---------|---------|
| Primeira sessão bem-sucedida | ≥80% dos novos usuários em ≤3 dias da instalação | Semana 1 pós-lançamento | % usuários que completam 1ª sessão com ≥1 card identificado e registro enviado dentro de 3 dias |

### Critérios de Sucesso v1

Ao final do mês 3 após o lançamento interno, a v1 é considerada bem-sucedida se **todos** os critérios abaixo forem atendidos:

1. **WAU ≥8** de 10 usuários-alvo com pelo menos 1 sessão por semana.
2. **≥70% das sessões** resultam em ≥1 registro enviado com sucesso ao Businessmap.
3. **≥60% dos registros** são confirmados sem edição no modo de revisão.
4. **Tempo médio de pós-processamento ≤3 minutos** (SLA de RNF-PERF-002).
5. **Nenhum incidente crítico de segurança** (dados enviados para fora dos domínios configurados, chave de API exposta).

---

## 10. Escopo Negativo

As funcionalidades abaixo estão explicitamente **fora do escopo da v1**. Qualquer solicitação de implementação dessas features deve ser tratada como mudança de escopo e avaliada separadamente.

### 1. Integrações com Jira, Trello ou outras ferramentas de gestão
**Por que não v1:** Cada ferramenta tem uma API, modelo de dados e autenticação diferentes. Suportar múltiplas ferramentas exigiria uma camada de abstração significativa que aumentaria a complexidade de desenvolvimento e manutenção exponencialmente. O produto resolve primeiro o problema do time que usa Businessmap — validar o produto em uma ferramenta antes de expandir.

**Quando reconsiderar:** Após validação do produto com o Businessmap e existência de demanda clara e recorrente de times que usam outras ferramentas.

### 2. Dashboard web de histórico de reuniões
**Por que não v1:** Um dashboard web exigiria infraestrutura de servidor, sistema de autenticação, sincronização de dados entre máquinas e armazenamento em nuvem — violando o princípio de dado 100% local que reduz a superfície de ataque e elimina custos de infraestrutura.

**Quando reconsiderar:** Se surgir necessidade demonstrada de acesso cross-device ao histórico ou de compartilhamento de histórico entre membros do time.

### 3. Multi-usuário e sincronização entre máquinas
**Por que não v1:** O Daily Scribe é uma ferramenta local por design. Sincronização implicaria armazenamento em nuvem, sistema de autenticação centralizado e gestão de conflitos de dados — aumentando significativamente a superfície de ataque e adicionando dependência de infraestrutura.

**Quando reconsiderar:** Após pelo menos 6 meses de uso do produto local, com evidência clara de que o histórico local é insuficiente para as necessidades do time.

### 4. Notificações mobile
**Por que não v1:** A plataforma-alvo é macOS desktop; os usuários estão na máquina durante as reuniões. O canal Slack já resolve a notificação mobile do resumo para quem não está na máquina.

**Quando reconsiderar:** Se o uso em dispositivos móveis se tornar parte recorrente do fluxo de trabalho do time durante as reuniões.

### 5. Suporte ao Windows
**Por que não v1:** A stack Electron permite suporte ao Windows em princípio, mas exigiria adaptações significativas: a captura de áudio em nível de sistema tem mecanismo diferente no Windows (WASAPI vs. CoreAudio), o equivalente ao Keychain é DPAPI ou Windows Credential Store (com APIs diferentes), e o comportamento de `setContentProtection` varia entre plataformas. Adicionalmente, o time-alvo usa exclusivamente macOS.

**Quando reconsiderar:** Após consolidação no macOS e demanda explícita do time ou de times adjacentes que usam Windows.

### 6. Diarização de speakers (identificação de quem falou)
**Por que não v1:** Identificar quem falou o quê exigiria um modelo de ML especializado para reconhecimento de voz por speaker, ou integração com APIs de diarização (ex: Google Chirp, AssemblyAI). Adiciona complexidade de implementação e custo sem garantia de acurácia satisfatória em condições reais de reunião (áudio do sistema com múltiplos participantes em call).

**Quando reconsiderar:** Se a rastreabilidade por speaker se mostrar necessária para o uso do Businessmap — por exemplo, para associar "quem disse o quê" ao card.

### 7. Exportação e compartilhamento de transcrições
**Por que não v1:** Exportação de transcrições está fora do caso de uso principal (registrar no Businessmap). Poderia também conflitar com a política de privacidade (RNG-002 — nenhum dado fora dos domínios configurados) se a exportação envolvesse serviços externos.

**Quando reconsiderar:** Se houver demanda de auditar ou arquivar transcrições externamente para fins de compliance ou documentação histórica.

### 8. IA tomando ações sobre cards (criar cards novos, mover status, alterar campos)
**Por que não v1:** Criar cards ou mover status exige contexto adicional sobre o processo do time que a transcrição isoladamente não fornece. O risco de ações incorretas sem revisão humana é alto e pode gerar confusão no Businessmap. O produto foca em registrar o que foi discutido, não em tomar decisões sobre o que fazer.

**Quando reconsiderar:** Após validação da acurácia de identificação e extração na v1, com ≥90% de precisão demonstrada, e co-design da feature com o time para definir guardrails adequados.

### 9. Captura de vídeo ou screenshots
**Por que não v1:** Captura de vídeo seria tecnicamente intrusiva (aumentaria significativamente o volume de dados processados e armazenados), e não é necessária para o caso de uso central de documentação de reuniões no Businessmap. Também levantaria questões de privacidade adicionais.

**Quando reconsiderar:** Se surgir necessidade demonstrada de evidência visual (ex: screenshots de diagramas discutidos) associada a cards no Businessmap.

---

## 11. Dependências e Riscos

### 11.1 Dependências Técnicas

| Dependência | Uso | Versão / Detalhe |
|-------------|-----|-----------------|
| **Gemini API (Google)** | Transcrição em tempo real + análise contextual + geração de resumos | Gemini 1.5 Flash/Pro (suporte a streaming obrigatório para transcrição em tempo real) |
| **Businessmap API** | Registro de comentários em cards; consulta de cards por nome | Autenticação por API token; documentação em https://businessmap.io/api |
| **Slack API** | Envio de mensagens para canais e DMs | Bot token com escopo `chat:write`; rate limit: 1 msg/sec por canal |
| **SMTP** | Envio de email com resumo | Configuração livre (Gmail, Outlook, servidor próprio) |
| **macOS Keychain Services** | Armazenamento seguro de todas as credenciais | Disponível em macOS 10.15+; API nativa via `node-keytar` ou equivalente |
| **SQLite** | Persistência local de sessões, registros e status | Via `better-sqlite3` ou Drizzle ORM com driver SQLite |
| **Electron + Screen Capture API** | Captura de áudio do sistema; invisibilidade em screen sharing | `setContentProtection(true)` para `NSWindow.sharingType = .none`; requer dialog de permissão macOS |

### 11.2 Dependências de Produto

| Dependência | Descrição | Risco |
|-------------|-----------|-------|
| **Permissões macOS** | Usuário deve conceder acesso a áudio do sistema em Ajustes de Sistema > Privacidade e Segurança. Sem permissão, o app não funciona. | Médio — fluxo guiado no US-001 mitiga; macOS pode mudar o fluxo de permissões em versões futuras |
| **Acesso à Businessmap API** | Requer token de API válido com permissões de leitura e escrita em cards. Dependente do plano da conta Businessmap do time. | Baixo — o time já usa Businessmap; validar plano suporta API |
| **Configuração do Slack bot** | Requer permissão de admin do workspace Slack para criar e instalar o bot com escopo `chat:write`. | Médio — depende de aprovação de admin; documentar claramente o processo de setup |

### 11.3 Riscos

| ID | Risco | Probabilidade | Impacto | Mitigação |
|----|-------|--------------|---------|-----------|
| **R-01** | Indisponibilidade da Gemini API durante reunião crítica | Média | Alto | Buffer de áudio offline (US-004b/c); batch transcription na recuperação; indicador visual claro de modo offline para o usuário. |
| **R-02** | Baixa acurácia da IA na identificação de cards por nome em ambiente real | Alta | Alto | Modo revisão como padrão (RN-036); badge de confiança (alta/média/baixa) em cada identificação; lista de não-identificados para revisão manual; iteração contínua de prompts com base no feedback do time. |
| **R-03** | Mudanças em versão futura do macOS quebrando captura de áudio ou invisibilidade em screen sharing | Baixa | Alto | Testar em betas públicos do macOS; `setContentProtection(true)` é API Electron estável e bem documentada; monitorar release notes da Apple; plano de contingência: fallback para captura de microfone. |
| **R-04** | Rate limits ou breaking changes na Businessmap API | Baixa | Médio | Retry com backoff; salvar como "Pendente" (nunca descartar silenciosamente); monitorar changelog da API Businessmap; implementar versionamento de contrato de API. |
| **R-05** | Scope creep durante o desenvolvimento | Média | Médio | Backlog priorizado com MoSCoW; escopo negativo documentado neste PRD (Seção 10); decisões de escopo passam pelo dono do produto antes de implementação. |
| **R-06** | Baixa adoção por fricção no setup inicial | Média | Alto | Wizard de primeiro acesso (US-019) com link direto para obter a chave Gemini gratuita em `aistudio.google.com`; documentação de setup no README; banner de configuração parcial para integrações opcionais. |
| **R-07** | Pós-processamento excedendo o SLA de 3 minutos para reuniões longas | Média | Médio | Chamadas paralelas à Gemini API (RNF-PERF-002); paginação de análise por blocos para transcrições acima de 1 hora; testes de carga com transcrições sintéticas de 2 horas antes do lançamento. |

---

## 12. Glossário

| Termo | Definição |
|-------|-----------|
| **Sessão** | Período entre o início e o encerramento de uma captura de áudio pelo usuário. Equivale a uma reunião monitorada. |
| **Card** | Item de trabalho gerenciado no Businessmap (ex-Kanbanize), identificado por número único ou nome. |
| **Pós-processamento** | Etapa executada após o encerramento da sessão: análise da transcrição completa, identificação de cards, extração de informações e geração de resumo. |
| **Modo Automático** | Configuração em que os registros são enviados ao Businessmap sem revisão manual após o pós-processamento. |
| **Modo de Revisão** | Configuração em que o usuário revisa, edita ou descarta cada registro antes do envio ao Businessmap. |
| **Buffer de Áudio** | Armazenamento temporário em memória de segmentos de áudio não transcritos durante indisponibilidade da Gemini API. |
| **Registro Pendente** | Comentário/evidência gerado pela IA que ainda não foi enviado ao Businessmap (por falha de API, token inválido ou aguardando revisão do usuário). |
| **Sugestão Proativa** | Notificação discreta (toast) exibida pelo app durante a reunião quando a IA identifica algo relevante na conversa em tempo real. |
| **Keychain** | Serviço nativo do macOS (Keychain Services) para armazenamento seguro de credenciais. Usado para guardar todas as chaves de API do usuário. |
| **Evidência** | Informação estruturada associada a um card do Businessmap — pode ser um impedimento, uma decisão, uma evidência de progresso ou um próximo passo. |
| **Transcrição em Rascunho** | Versão preliminar da transcrição gerada em tempo real durante a sessão, antes do refinamento realizado no pós-processamento. |
| **Universal Binary** | Formato de executável macOS que contém código nativo para Apple Silicon (arm64) e Intel (x86_64) em um único arquivo distribuível. |
| **Sessão Ativa** | Sessão atualmente no estado de captura de áudio, entre o clique em "Iniciar Sessão" e o clique em "Encerrar Sessão". Apenas uma sessão ativa é permitida por instância do app (RNG-004). |
| **Pós-processamento Pendente** | Estado de uma sessão que foi encerrada mas cujo pós-processamento ainda não foi concluído — por indisponibilidade da Gemini API, falha de rede ou erro interno. |
| **Modo Offline** | Estado do app quando a Gemini API está indisponível por mais de 2 minutos. Neste estado, o app para de transcrever em tempo real e começa a bufferizar o áudio em memória RAM para processamento em batch após a recuperação. |
| **Confiança de Identificação** | Nível de certeza atribuído pela IA à identificação de um card do Businessmap na transcrição. Níveis: alta (identificado por número exato), média (identificado por nome com correspondência única), baixa (identificado por nome com múltiplos candidatos ou correspondência parcial). |
| **Comentário Estruturado** | Comentário formatado criado pelo Daily Scribe no Businessmap, iniciando com o prefixo "[Daily Scribe — DD/MM/AAAA HH:MM]" e organizado por categorias de informação (Impedimento, Decisão, Evidência de Progresso, Próximo Passo). |
| **Idempotência** | Propriedade que garante que o mesmo registro nunca seja enviado duas vezes ao Businessmap, mesmo em caso de retentativa. Implementada via hash SHA-256 composto por texto extraído + card ID + session UUID, armazenado no SQLite local e verificado antes de cada envio. |
| **Wizard de Primeiro Acesso** | Fluxo de configuração guiada exibido somente na primeira abertura do app sem nenhuma chave de API configurada. Composto por 3 passos: (1) Gemini API obrigatória, (2) Businessmap opcional, (3) Slack/Email opcional. Após a primeira configuração, substituído por banner em reaberturas com configuração parcial. |
| **Ativação (do usuário)** | Momento em que o usuário completa com sucesso a primeira sessão com pelo menos um card identificado e um registro enviado ao Businessmap. Considerado o marco de conversão para usuário ativo do produto. |

---

## 13. Matriz de Rastreabilidade

### Tabela 1: User Story → Requisito Funcional

| User Story | Requisitos Funcionais |
|-----------|----------------------|
| US-001 | RF-001, RF-002 |
| US-002 | RF-001, RF-002 |
| US-003 | RF-004, RF-005 |
| US-004a | RF-004, RF-005 |
| US-004b | RF-003, RF-004 |
| US-004c | RF-003, RF-004 |
| US-005 | RF-006, RF-007 |
| US-006 | RF-006, RF-007 |
| US-007 | RF-007, RF-008 |
| US-008 | RF-008, RF-009 |
| US-009 | RF-011 |
| US-010 | RF-011 |
| US-011 | RF-012 |
| US-012 | RF-013 |
| US-013 | RF-014 |
| US-014 | RF-014, RF-015 |
| US-015 | RF-009, RF-010, RF-014 |
| US-016a | RF-016 |
| US-016b | RF-016 |
| US-016c | RF-012, RF-013, RF-016 |
| US-017 | RF-016, RF-017 |
| US-018 | RF-014, RF-015 |
| US-019 | RF-016 |

### Tabela 2: Requisito Funcional → User Stories

| Requisito Funcional | User Stories |
|--------------------|-------------|
| RF-001 | US-001, US-002 |
| RF-002 | US-001, US-002 |
| RF-003 | US-004b, US-004c |
| RF-004 | US-003, US-004a, US-004b, US-004c |
| RF-005 | US-003, US-004a |
| RF-006 | US-005, US-006 |
| RF-007 | US-005, US-006, US-007 |
| RF-008 | US-007, US-008 |
| RF-009 | US-008, US-015 |
| RF-010 | US-015 |
| RF-011 | US-009, US-010 |
| RF-012 | US-011, US-016c |
| RF-013 | US-012, US-016c |
| RF-014 | US-013, US-014, US-015, US-018 |
| RF-015 | US-014, US-015, US-018 |
| RF-016 | US-016a, US-016b, US-016c, US-017, US-019 |
| RF-017 | US-017 |

### Tabela 3: Cobertura por Prioridade

| Prioridade | Quantidade de US | Quantidade de RF | Observações |
|------------|-----------------|-----------------|-------------|
| **Must Have** | 14 US | 10 RF | Núcleo do produto; todos obrigatórios para o MVP |
| **Should Have** | 7 US | 5 RF | Importantes para adoção; planejados para a v1 completa |
| **Could Have** | 2 US | 2 RF | Desejáveis; podem ser adiados para a v1.1 |

**Must Have US:** US-001, US-002, US-004a, US-004b, US-004c, US-005, US-006, US-007, US-013, US-016a, US-016b, US-017, US-019, US-011

**Should Have US:** US-003, US-008, US-009, US-014, US-015, US-016c, US-018

**Could Have US:** US-010, US-012

### Resultado da Verificação de Integridade

- Todos os 23 US têm pelo menos 1 RF associado: ✅
- Todos os 17 RF têm pelo menos 1 US associado: ✅
- Todos os RF de prioridade Must Have têm pelo menos 1 US de prioridade Must Have: ✅
- Nenhum RF orphan (RF sem US): ✅
- Nenhum US orphan (US sem RF): ✅

---

*Documento gerado em 23 de abril de 2026. Versão 1.0 — Aprovado para Tech Decisions (Etapa 05).*

---

## Decisões Técnicas

> Adicionado na Etapa 05 — Tech Decisions
> Input: prd.md (Etapa 04) + design.md (Etapa 04b/c) → Enriquecimento para spec-gen (Etapa 06)

---

### 1. Database

**Tecnologia:** SQLite local — arquivo em `~/Library/Application Support/DailyScribe/`
**Justificativa:** App desktop local por design (sem servidor, sem sincronização remota). SQLite é o banco ideal para dados locais em Electron: zero configuração, ACID-compliant, amplamente suportado e alinhado ao princípio de dado 100% local que elimina superfície de ataque e custos de infraestrutura.
**ORM / Client:** TypeORM com driver `better-sqlite3`
**Justificativa do ORM:** TypeORM é consistente com o ecossistema TypeScript do time; migrations gerenciadas via CLI (`typeorm migration:generate` / `migration:run`) permitem evoluir o schema sem risco em atualizações do app.

#### Modelagem de Entidades

##### sessions — Sessão de captura de áudio

| Campo | Tipo | Nullable | Constraints | Observações |
| --- | --- | --- | --- | --- |
| id | uuid | NOT NULL | PRIMARY KEY | gerado por `randomUUID()` do Node.js crypto |
| started_at | datetime | NOT NULL | — | timestamp de início da sessão |
| ended_at | datetime | Y | — | NULL enquanto sessão está ativa |
| duration_seconds | integer | Y | CHECK >= 0 | calculado ao encerrar a sessão |
| status | varchar(30) | NOT NULL | CHECK enum | ver enum abaixo |
| transcript_full | text | Y | — | transcrição completa consolidada no pós-processamento |
| created_at | datetime | NOT NULL | DEFAULT CURRENT_TIMESTAMP | — |
| updated_at | datetime | NOT NULL | DEFAULT CURRENT_TIMESTAMP | atualizado via TypeORM lifecycle hooks |

**Enum `sessions.status`:** `active` \| `processing` \| `completed` \| `failed` \| `pending_postprocessing`

##### transcription_segments — Segmentos de transcrição em tempo real

| Campo | Tipo | Nullable | Constraints | Observações |
| --- | --- | --- | --- | --- |
| id | uuid | NOT NULL | PRIMARY KEY | — |
| session_id | uuid | NOT NULL | FK → sessions.id ON DELETE CASCADE | — |
| segment_timestamp | datetime | NOT NULL | — | timestamp do início do segmento de áudio |
| text | text | Y | — | NULL quando status = untranscribed |
| status | varchar(20) | NOT NULL | CHECK enum | — |
| retry_count | integer | NOT NULL | DEFAULT 0, CHECK >= 0 | número de retentativas realizadas |
| created_at | datetime | NOT NULL | DEFAULT CURRENT_TIMESTAMP | — |

**Enum `transcription_segments.status`:** `transcribed` \| `untranscribed`

##### identified_cards — Cards do Businessmap identificados na sessão

| Campo | Tipo | Nullable | Constraints | Observações |
| --- | --- | --- | --- | --- |
| id | uuid | NOT NULL | PRIMARY KEY | — |
| session_id | uuid | NOT NULL | FK → sessions.id ON DELETE CASCADE | — |
| card_id | varchar(50) | Y | — | ID numérico do card no Businessmap; NULL se identificado apenas por nome |
| card_name | varchar(255) | Y | — | nome do card como mencionado na transcrição |
| confidence | varchar(10) | NOT NULL | CHECK enum | — |
| created_at | datetime | NOT NULL | DEFAULT CURRENT_TIMESTAMP | — |

**Enum `identified_cards.confidence`:** `high` \| `medium` \| `low`

##### records — Evidências extraídas por card e categoria

| Campo | Tipo | Nullable | Constraints | Observações |
| --- | --- | --- | --- | --- |
| id | uuid | NOT NULL | PRIMARY KEY | — |
| session_id | uuid | NOT NULL | FK → sessions.id ON DELETE CASCADE | — |
| identified_card_id | uuid | NOT NULL | FK → identified_cards.id ON DELETE CASCADE | — |
| category | varchar(30) | NOT NULL | CHECK enum | tipo de evidência extraída |
| text | text | NOT NULL | — | síntese gerada pela IA (máx. 3 parágrafos) |
| status | varchar(20) | NOT NULL | CHECK enum | ciclo de vida do registro |
| hash_sha256 | varchar(64) | NOT NULL | UNIQUE | hash(texto + card_id + session_id) para idempotência |
| businessmap_comment_id | varchar(100) | Y | — | ID do comentário criado no Businessmap; NULL até envio |
| created_at | datetime | NOT NULL | DEFAULT CURRENT_TIMESTAMP | — |
| updated_at | datetime | NOT NULL | DEFAULT CURRENT_TIMESTAMP | — |

**Enum `records.category`:** `impedimento` \| `decisao` \| `evidencia_progresso` \| `proximo_passo` \| `mencao`
**Enum `records.status`:** `pending` \| `sent` \| `discarded` \| `pending_review` \| `pending_sync`

**Obs:** registros com `category = 'mencao'` nunca são enviados ao Businessmap (RN-013) — o status máximo que atingem é `pending_review` ou `discarded`.

##### app_preferences — Preferências de comportamento do app

| Campo | Tipo | Nullable | Constraints | Observações |
| --- | --- | --- | --- | --- |
| id | integer | NOT NULL | PRIMARY KEY = 1 (singleton) | apenas uma linha; usar upsert |
| registration_mode | varchar(20) | NOT NULL | DEFAULT 'review', CHECK enum | `automatic` \| `review` |
| proactive_suggestions | boolean | NOT NULL | DEFAULT 1 | 1 = ativado |
| analysis_window_minutes | integer | NOT NULL | DEFAULT 5, CHECK IN (3,5,10,15) | janela de análise sob demanda |
| ai_output_language | varchar(10) | NOT NULL | DEFAULT 'auto' | `auto` \| `pt-BR` \| `en-US` |
| updated_at | datetime | NOT NULL | DEFAULT CURRENT_TIMESTAMP | — |

> **Credenciais (Gemini, Businessmap, Slack, SMTP):** armazenadas exclusivamente no macOS Keychain Services via `node-keytar` — nunca nesta tabela nem em nenhum arquivo em disco (RNF-SEC-001, RN-032).

#### Relacionamentos

- `sessions` 1:N `transcription_segments` via `session_id` — segmentos pertencem a uma sessão
- `sessions` 1:N `identified_cards` via `session_id` — cards identificados por sessão
- `sessions` 1:N `records` via `session_id` — evidências extraídas por sessão
- `identified_cards` 1:N `records` via `identified_card_id` — múltiplos registros por card identificado (um por categoria)

#### Estratégia de Deleção

- **`sessions`**: hard delete (RN-037 — exclusão permanente e irreversível sem lixeira)
- **`transcription_segments`, `identified_cards`, `records`**: hard delete em CASCADE ao deletar a session pai — sem valor independente da sessão que os originou
- **`app_preferences`**: nunca deletada — tabela singleton, apenas atualizada

#### Indexes de Performance

- `records(hash_sha256)` UNIQUE — verificação de idempotência antes de cada envio ao Businessmap
- `transcription_segments(session_id)` — listagem de segmentos por sessão
- `identified_cards(session_id)` — listagem de cards por sessão
- `records(session_id)` — listagem de evidências por sessão
- `records(status)` — queries de registros pendentes para reenvio
- `sessions(started_at DESC)` — histórico paginado em ordem cronológica decrescente

#### Estratégia de Migrations

TypeORM Migrations com CLI (`typeorm migration:generate`, `migration:run`).
**`synchronize: false`** em todos os ambientes — nunca usar auto-sync em produção para evitar migrações destrutivas silenciosas em atualizações do app.
Migrations são executadas automaticamente no startup do app (main process) antes de abrir a janela principal.

---

### 2. Backend / Electron Main Process

**Arquitetura:** App desktop Electron — sem servidor remoto, sem API externa exposta. Todo o processamento ocorre no **main process** do Electron. O renderer (React) comunica-se com o main process exclusivamente via IPC.
**Runtime:** Node.js embarcado no Electron (versão determinada pela versão do Electron escolhida)
**Linguagem:** TypeScript strict mode
**Framework:** TypeScript puro — sem framework de DI (sem NestJS no main process). Serviços instanciados e compostos manualmente no startup para manter startup leve (meta: cold start ≤5s — RNF-PERF-003).

**Build / Bundler:**
- **Desenvolvimento:** `electron-vite` — Vite para o renderer (HMR em tempo real) + esbuild para o main process
- **Distribuição:** `electron-builder` — empacotamento Universal Binary `.dmg` para macOS arm64 + x64 (RNF-COMPAT-001/002)

#### Serviços do Main Process

| Serviço | Responsabilidade |
| --- | --- |
| `AudioCaptureService` | Captura de áudio do sistema via `desktopCapturer` do Electron; buffer em memória para modo offline |
| `TranscriptionService` | Envio de segmentos à Gemini API em streaming; backoff exponencial; marcação de trechos não transcritos |
| `AnalysisService` | Post-processing: identificação de cards, extração de categorias, geração de resumo via Gemini API em batch com `Promise.all` |
| `BusinessmapService` | Registro de comentários via REST API; retry 3x/5s; verificação de idempotência via `hash_sha256` |
| `SlackService` | Envio de resumo via `@slack/web-api`; retry único após 60s em rate limit 429 |
| `SmtpService` | Envio de email via `nodemailer`; falha reportada ao usuário imediatamente |
| `KeychainService` | Leitura e escrita de credenciais no macOS Keychain Services via `node-keytar` |
| `SessionService` | Orquestração do ciclo de vida de sessão; coordena os demais serviços; emite eventos de progresso via IPC |
| `SettingsService` | Leitura e escrita de preferências no SQLite (`app_preferences`) |

#### Padrão de IPC (Main ↔ Renderer)

**Mecanismo:** `contextBridge` + preload script; `nodeIntegration: false` no renderer (segurança — RNF-SEC-003).
- **Request/response:** `ipcMain.handle()` + `ipcRenderer.invoke()` — usado para queries e mutations
- **Push events (main → renderer):** `webContents.send()` — usado para atualizações em tempo real

**Canais IPC principais:**

| Canal | Direção | Tipo | Descrição |
| --- | --- | --- | --- |
| `session:start` | renderer → main | invoke | Inicia captura de áudio |
| `session:stop` | renderer → main | invoke | Encerra sessão e dispara post-processing |
| `transcription:segment` | main → renderer | push | Novo segmento transcrito (texto + status) |
| `session:offline-status` | main → renderer | push | Mudança de status offline/online + progresso do buffer |
| `session:postprocessing-progress` | main → renderer | push | Progresso por etapa do ProgressStepper |
| `session:completed` | main → renderer | push | Post-processing concluído; modo automático ou revisão |
| `records:list` | renderer → main | invoke | Lista registros de uma sessão para revisão |
| `records:confirm` | renderer → main | invoke | Confirma registro para envio |
| `records:discard` | renderer → main | invoke | Descarta registro |
| `records:edit` | renderer → main | invoke | Edita texto de um registro |
| `records:send-confirmed` | renderer → main | invoke | Dispara envio dos registros confirmados ao Businessmap |
| `history:list` | renderer → main | invoke | Lista histórico paginado de sessões |
| `history:get` | renderer → main | invoke | Detalhe de uma sessão (transcrição + registros) |
| `history:delete` | renderer → main | invoke | Exclui sessão permanentemente (CASCADE) |
| `settings:get` | renderer → main | invoke | Lê preferências do SQLite |
| `settings:save` | renderer → main | invoke | Salva preferências no SQLite |
| `keychain:save` | renderer → main | invoke | Salva credencial no macOS Keychain |
| `keychain:get` | renderer → main | invoke | Lê credencial do Keychain (mascarada) |
| `keychain:delete` | renderer → main | invoke | Remove credencial do Keychain |
| `keychain:test` | renderer → main | invoke | Testa conectividade de uma integração |
| `notification:send` | main → renderer | push | Notificação nativa macOS via `Notification` API do Electron |

#### Integrações Externas

| Serviço | Propósito | Biblioteca | Tipo de Integração |
| --- | --- | --- | --- |
| Gemini API | Transcrição em tempo real (streaming) + análise + geração de resumo (batch) | `@google/generative-ai` | SDK oficial + streaming |
| Businessmap API | Registro de comentários em cards; consulta de cards por nome | `node-fetch` ou `axios` | REST API com API token |
| Slack API | Envio de resumo para canal/DM | `@slack/web-api` | SDK oficial Bot token |
| SMTP | Envio de email com resumo | `nodemailer` | SMTP direto |
| macOS Keychain | Armazenamento seguro de todas as credenciais | `node-keytar` | API nativa macOS via binding Node |

#### Post-Processing Pipeline

Executado no main process como cadeia de async/await com `Promise.all` onde aplicável:

| Etapa | Implementação | Paralelismo |
| --- | --- | --- |
| 1. Analisando transcrição | `AnalysisService.analyzeTranscript()` | Sequencial (entrada para etapa 2) |
| 2. Identificando cards | `AnalysisService.identifyCards()` + `BusinessmapService.lookupCards()` | `Promise.all` para múltiplos cards |
| 3. Extraindo informações | `AnalysisService.extractRecords()` | `Promise.all` por card identificado |
| 4. Registrando no Businessmap | `BusinessmapService.postComments()` | `Promise.all` para múltiplos cards (respeitando rate limit) |
| 5. Gerando resumo | `AnalysisService.generateSummary()` + `SlackService.send()` + `SmtpService.send()` | Resumo gerado em paralelo com etapa 4; envios são independentes |

Cada etapa emite eventos IPC `session:postprocessing-progress` com `{ step, status, error? }` para atualizar o `ProgressStepper` no renderer.

#### Política de Erros de Serviços Externos

- **Gemini API falha transitória (5xx):** retry com backoff exponencial 1s/2s/4s; após 3 falhas → segmento marcado `[não transcrito]`; captura continua
- **Gemini API indisponível >2min:** modo offline com buffer de áudio em memória (30min max — RN-008); ao recuperar, transcrição em batch em ordem cronológica
- **Businessmap API 5xx:** retry 3x com intervalo de 5s; após esgotar → `records.status = pending_sync`; nunca descarta silenciosamente (RNG-006)
- **Businessmap API 4xx (token inválido):** alerta imediato ao usuário + `records.status = pending_sync`
- **Slack API 429:** aguarda `Retry-After` (padrão: 60s) + retry único
- **SMTP falha:** notificação imediata ao usuário; resumo salvo localmente como pendente

---

### 3. Frontend

**Framework:** React 18 + TypeScript strict mode (compilado pelo electron-vite via Vite)
**Linguagem:** TypeScript 5.x — strict mode, sem `any` explícito
**Versão mínima do Node:** Node.js embarcado pelo Electron (não requer Node.js do sistema do usuário)

#### Design System e Estilização

> Decisões do `design.md` v1.1 — já validadas pelo `/ux-reviewer`. Confirmadas abaixo, não reabertas.

**Design System:** shadcn/ui (Radix UI primitives + Tailwind CSS)
**Estilização:** Tailwind CSS com tokens CSS customizados (variáveis CSS declaradas em `:root` no `design.md` — paleta, tipografia, espaçamento, bordas, sombras, z-index, transições, layout)
**Tema:** Dark mode only — sem toggle de tema, sem tokens de light mode na v1
**Fontes:** Inter (wght 400–700) + JetBrains Mono (wght 400–500) via Google Fonts
**Janela:** Electron `frameless BrowserWindow` (640×500px) sem barra de título nativa do macOS

**Componentes shadcn/ui utilizados:** `Button`, `Dialog`, `Toast`, `Input`, `Label`, `Toggle`, `Tooltip`, `Badge`, `Separator`, `ScrollArea`, `Progress`

**Componentes customizados (sem equivalente no shadcn/ui):**

| Componente | Descrição |
| --- | --- |
| `StatusIndicator` | Ponto animado (pulse verde) para estado de gravação |
| `TranscriptView` | Scroll contínuo de transcrição em tempo real com auto-scroll |
| `ReviewRecordCard` | Card de revisão com ações Confirmar/Editar/Descartar |
| `ProgressStepper` | 5 etapas do post-processing com estados pending/current/done/error |
| `ApiKeyInput` | Input password com máscara, botão "Testar" e badge de status |
| `TimerDisplay` | Timer em JetBrains Mono monoespaçado |
| `ConfidenceBadge` | Badge semântico alta/média/baixa em verde/amber/azul |
| `SessionListItem` | Item do histórico com expansão inline |
| `OfflineBanner` | Banner amber de indisponibilidade de API/rede |
| `IncompleteConfigBanner` | Banner warning/error de configuração parcial ou Gemini inválida |
| `OnDemandAnalysis` | Botão + card de resultado de análise sob demanda |

#### Estado Global

**Biblioteca:** Zustand v5 — stores por domínio

| Store | Responsabilidade |
| --- | --- |
| `sessionStore` | Status da sessão (`idle` / `recording` / `processing` / `completed`), modo de registro, timer |
| `transcriptStore` | Segmentos de transcrição em tempo real + status offline + progresso do buffer |
| `postProcessingStore` | Progresso por etapa do post-processing; erros por etapa |
| `uiStore` | Tab ativa (`session` / `summary` / `history`), painel aberto (`null` / `review` / `history` / `settings`) |
| `recordsStore` | Registros da sessão atual para o painel de revisão |

**Navegação:** State-based via `uiStore` — sem react-router. Não há URLs em app Electron local.

#### Comunicação com Main Process (IPC)

Custom hooks por domínio que encapsulam `ipcRenderer.invoke()` e subscrevem push events via `ipcRenderer.on()`:

| Hook | Função |
| --- | --- |
| `useSession()` | Controla start/stop de sessão; atualiza `sessionStore` |
| `useTranscript()` | Recebe push events `transcription:segment`; popula `transcriptStore` |
| `usePostProcessing()` | Recebe push events `session:postprocessing-progress`; popula `postProcessingStore` |
| `useRecords()` | Queries e mutations de registros (confirmar, editar, descartar, enviar) |
| `useHistory()` | Lista e detalhe de sessões; exclusão |
| `useSettings()` | Leitura e escrita de preferências e credenciais (Keychain) |

#### Formulários

**Biblioteca:** React Hook Form + Zod
**Uso:** Painel Settings (credenciais + preferências) e Wizard de primeiro acesso (3 passos)
**Validação:** Schemas Zod por formulário; validação em tempo real com `mode: 'onChange'`

#### Bibliotecas Especiais

Nenhuma além das definidas no `design.md` — o app não requer gráficos, drag-and-drop, canvas, mapas ou editor de texto rico na v1.

---

### 4. Segurança

#### Modelo de Autenticação

**Autenticação de usuário:** Nenhuma — o app é local, single-user, sem login/signup. Não há contas, sessões de usuário, nem tokens de identidade.

**Justificativa:** Ferramenta interna, instalada em uma única máquina por usuário. Não há dado de multi-tenancy, nenhuma interface web pública e nenhum recurso compartilhado entre instâncias. Autenticação adicionaria fricção sem benefício de segurança real no modelo de uso.

#### Gerenciamento de Credenciais

**Mecanismo:** macOS Keychain Services via `node-keytar`
**Escopo:** Todas as credenciais externas são armazenadas exclusivamente no Keychain. Nenhuma credencial é armazenada em SQLite, `localStorage`, arquivos `.env` ou qualquer outro mecanismo de texto plano.
**Credenciais gerenciadas:**

| Credencial | Keychain service | Keychain account |
| --- | --- | --- |
| Gemini API Key | `daily-scribe` | `gemini-api-key` |
| Businessmap API Token | `daily-scribe` | `businessmap-token` |
| Slack Webhook URL | `daily-scribe` | `slack-webhook-url` |
| Credencial SMTP (senha) | `daily-scribe` | `smtp-password` |

**UI:** Após salvar, apenas os últimos 4 caracteres são exibidos na Settings (RN-034). Campo de input tipo password com toggle de visibilidade.

#### Segurança do Processo Electron

| Mecanismo | Configuração |
| --- | --- |
| `nodeIntegration` | `false` — o renderer não tem acesso direto às APIs do Node.js |
| `contextIsolation` | `true` — scripts do renderer isolados do contexto Electron |
| `contextBridge` | Única ponte entre main e renderer — apenas IPC channels explicitamente declarados |
| `webSecurity` | `true` — política CORS padrão do Chromium ativa |
| `sandbox` | Renderer em modo sandbox (padrão Electron 20+) |

#### Content Security Policy (CSP)

O renderer não carrega nenhum recurso externo. CSP aplicada via meta tag no `index.html`:

```
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline';
font-src 'self';
img-src 'self' data:;
connect-src 'none';
```

**Justificativa:** O renderer não faz requisições HTTP diretamente — toda comunicação com APIs externas passa pelo main process via IPC. `connect-src 'none'` impede qualquer tentativa de comunicação externa diretamente do renderer.

#### Proteção de Tela e Screen Sharing

**`setContentProtection(true)`** aplicado em toda `BrowserWindow` principal — a janela do app é invisível em capturas de tela e screen sharing no macOS (NSWindow.sharingType = `.none`). Garante que o conteúdo de reuniões capturado não apareça ao compartilhar tela durante a própria reunião (RNF-USAB-001).

#### Dados em Repouso

| Dado | Armazenamento | Nível de Proteção |
| --- | --- | --- |
| Transcrições e registros | SQLite em `~/Library/Application Support/DailyScribe/` | Proteção do sistema de arquivos macOS (acesso restrito ao usuário atual); sem criptografia adicional na v1 |
| Credenciais de API | macOS Keychain | Criptografia nativa do macOS; acesso requer autorização do usuário |
| Preferências do app | SQLite (tabela `app_preferences`) | Mesmo escopo do banco — sem credenciais |

**Nota:** A criptografia do banco SQLite (`SQLCipher`) não é implementada na v1. O conteúdo das transcrições é sensível (reuniões internas), mas está sob proteção padrão de permissões do macOS e não é transmitido para fora dos domínios configurados pelo usuário.

#### Privacidade e Telemetria

**Zero telemetria** (RNF-SEC-002): O app não faz nenhuma requisição para fora dos domínios explicitamente configurados pelo usuário (Gemini, Businessmap, Slack, SMTP). Nenhum SDK de analytics, nenhum serviço de crash reporting, nenhum ping de heartbeat para servidores externos.

**LGPD:** Não aplicável — ferramenta interna sem coleta de dados pessoais de usuários externos ao time.

#### Sanitização de Inputs

Todos os campos de entrada do painel Settings e do Wizard de primeiro acesso são validados com schemas Zod antes de persistir (RNF-SEC-003):
- URLs validadas com `z.string().url()`
- API keys validadas com comprimento mínimo e caracteres permitidos
- Endereços de email com `z.string().email()`
- Campos numéricos com `z.number().min().max()`

Validação client-side no renderer; nenhum dado inválido chega ao main process ou ao Keychain.

#### Code Signing e Distribuição

**Assinatura:** Apple Developer certificate configurado no electron-builder (`mac.identity`)
**Target:** Universal Binary (arm64 + x64) — suporte nativo a Apple Silicon e Intel
**Distribuição:** `.dmg` assinado via canal interno (e.g., repositório Git ou compartilhamento de rede interno)
**Notarização:** Não obrigatória para distribuição interna — apenas o code signing é suficiente para eliminar bloqueios do GateKeeper no macOS

#### Rate Limiting de APIs Externas

Conforme definido no PRD (seção de RNFs), limites aplicados no main process por serviço:

| Serviço | Limite | Estratégia |
| --- | --- | --- |
| Gemini API | 2 RPM (free tier) | Fila com delay de 30s entre requisições de transcrição |
| Businessmap API | 30 req/min | Counter com sliding window de 60s |
| Slack Webhook | 1 req/s | Fila com delay de 1s entre chamadas |
| SMTP | Sem limite explícito | Rate limiting não necessário (1 email por sessão) |
