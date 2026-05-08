export const DEFAULT_PROJECT_DOCUMENTATION_SLUG = "auth-service"

const PROJECT_DOCUMENTATION_CONTENT: Record<string, string> = {
  "auth-service": `# Serviço de Autenticação

O **Serviço de Auth** é o componente central de identidade da plataforma. Ele emite e valida tokens JWT, gerencia sessões de usuário, controla o ciclo de vida de credenciais e expõe os fluxos OAuth 2.0 para integrações de terceiros. Todos os outros serviços delegam autenticação e autorização a ele.

> Este serviço é crítico para a plataforma. Alterações nos contratos de token ou na política de expiração exigem aprovação do tech lead e notificação prévia a todos os serviços consumidores.

## Visão geral da arquitetura

O serviço é uma aplicação NestJS standalone com PostgreSQL para persistência de usuários e sessões, Redis para cache de tokens revogados e rate limiting, e um módulo separado de eventos publicados via RabbitMQ para notificações assíncronas.

\`\`\`
┌─────────────────────────────────────────────────────────────┐
│                      Auth Service                           │
│                                                             │
│   ┌──────────┐   ┌──────────┐   ┌──────────────────────┐   │
│   │  /login  │   │ /refresh │   │  /oauth/callback/:p  │   │
│   └────┬─────┘   └────┬─────┘   └──────────┬───────────┘   │
│        │              │                     │               │
│   ┌────▼──────────────▼─────────────────────▼───────────┐  │
│   │                  AuthService (core)                  │  │
│   └────┬────────────────────────┬────────────────────────┘  │
│        │                        │                           │
│   ┌────▼───────┐         ┌──────▼────────┐                  │
│   │ PostgreSQL │         │     Redis     │                  │
│   │ (usuários) │         │ (blacklist +  │                  │
│   │            │         │  rate limit)  │                  │
│   └────────────┘         └───────────────┘                  │
└─────────────────────────────────────────────────────────────┘
\`\`\`

## Autenticação com email e senha

### POST /auth/login

Autentica um usuário com email e senha. Retorna um par \`access_token\` / \`refresh_token\`.

\`\`\`http
POST /auth/login
Content-Type: application/json

{
  "email": "usuario@exemplo.com",
  "password": "senhaSegura123!"
}
\`\`\`

**Resposta de sucesso \`200 OK\`:**

\`\`\`json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4...",
  "token_type": "Bearer",
  "expires_in": 900
}
\`\`\`

> O \`access_token\` expira em **15 minutos**. O \`refresh_token\` expira em **7 dias** e é de uso único — cada renovação gera um novo par.

**Erros comuns:**

| Status | Código | Descrição |
|--------|--------|-----------|
| \`401\` | \`INVALID_CREDENTIALS\` | Email ou senha incorretos |
| \`403\` | \`ACCOUNT_DISABLED\` | Conta suspensa ou desativada |
| \`429\` | \`RATE_LIMITED\` | Mais de 10 tentativas em 5 minutos |

### Renovação do token

\`\`\`http
POST /auth/refresh
Content-Type: application/json

{
  "refresh_token": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4..."
}
\`\`\`

> Tokens de refresh são **rotacionados a cada uso**. Se um token já usado for apresentado novamente, a família inteira é revogada imediatamente — mecanismo de detecção de roubo de sessão.

## Logout e revogação de sessão

### POST /auth/logout

Revoga o \`refresh_token\` atual e adiciona o \`access_token\` à blacklist no Redis até sua expiração natural.

\`\`\`http
POST /auth/logout
Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
\`\`\`

**Resposta \`204 No Content\`** — sem corpo.

Para revogar **todas as sessões** de um usuário simultaneamente (ex: troca de senha, suspeita de comprometimento):

\`\`\`http
POST /auth/logout/all
Authorization: Bearer <token_do_usuario>
\`\`\`

Isso incrementa o campo \`token_version\` no registro do usuário. Todos os tokens emitidos com versão anterior são automaticamente rejeitados na validação.

## OAuth 2.0

O serviço suporta login social via três provedores. O fluxo é Authorization Code com PKCE.

### Provedores disponíveis

| Provedor | Identificador | Escopos solicitados |
|----------|---------------|---------------------|
| Google | \`google\` | \`openid email profile\` |
| GitHub | \`github\` | \`read:user user:email\` |
| Microsoft | \`microsoft\` | \`openid email profile\` |

### Iniciando o fluxo

\`\`\`http
GET /auth/oauth/authorize/google?redirect_uri=https://app.exemplo.com/callback
\`\`\`

O serviço gera o \`code_verifier\` e \`state\`, armazena no Redis com TTL de 10 minutos, e redireciona o browser para o provedor.

### Callback

\`\`\`http
GET /auth/oauth/callback/google?code=AUTH_CODE&state=STATE_TOKEN
\`\`\`

Após validar o \`state\` e trocar o \`code\` por tokens com o provedor, o serviço:

1. Busca ou cria o usuário pelo email retornado
2. Vincula a identidade OAuth ao usuário (tabela \`oauth_identities\`)
3. Emite o par \`access_token\` / \`refresh_token\` da plataforma
4. Redireciona para o \`redirect_uri\` com os tokens como query params fragmentados

> Nunca retorne tokens sensíveis como query params em produção se o redirect_uri for uma URL pública. Use o fluxo de \`code\` intermediário ou cookies HttpOnly.

## Estrutura do JWT

O \`access_token\` é um JWT assinado com RS256 (chave privada em variável de ambiente \`JWT_PRIVATE_KEY\`).

\`\`\`json
{
  "sub": "usr_01hx3k9p2q7r8s4t5u6v7w8x9y",
  "email": "usuario@exemplo.com",
  "roles": ["member"],
  "org_id": "org_01hx3k9p2q7r8s4t5u6v7w8x9y",
  "token_version": 3,
  "iat": 1746188000,
  "exp": 1746188900,
  "iss": "auth.perssua.internal"
}
\`\`\`

### Validação em outros serviços

Outros serviços devem validar o token usando a **chave pública** disponível em:

\`\`\`
GET /auth/.well-known/jwks.json
\`\`\`

> Nunca valide tokens com a chave privada. Nunca copie a chave privada para outros serviços. Use sempre o endpoint JWKS para rotação automática de chaves.

\`\`\`ts
// Exemplo com jose (Node.js)
import { createRemoteJWKSet, jwtVerify } from 'jose'

const JWKS = createRemoteJWKSet(
  new URL('https://auth.perssua.internal/.well-known/jwks.json')
)

const { payload } = await jwtVerify(token, JWKS, {
  issuer: 'auth.perssua.internal',
})
\`\`\`

## Gerenciamento de senhas

### Requisitos de força

As senhas são validadas com \`zxcvbn\` antes de serem aceitas. A pontuação mínima é **3** (de 4). Requisitos mínimos:

- Pelo menos 10 caracteres
- Pelo menos 1 letra maiúscula
- Pelo menos 1 número ou símbolo
- Não pode ser igual às 5 últimas senhas usadas

### Redefinição de senha

\`\`\`http
POST /auth/password/forgot
Content-Type: application/json

{ "email": "usuario@exemplo.com" }
\`\`\`

Sempre retorna \`200 OK\` independente de o email existir — evita enumeração de usuários.

O link enviado por email contém um token opaco com TTL de **1 hora**. Após o uso, é invalidado imediatamente.

\`\`\`http
POST /auth/password/reset
Content-Type: application/json

{
  "token": "a1b2c3d4e5f6...",
  "new_password": "novaSenhaForte456!",
  "confirm_password": "novaSenhaForte456!"
}
\`\`\`

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|----------|-------------|-----------|
| \`DATABASE_URL\` | ✅ | Connection string PostgreSQL |
| \`REDIS_URL\` | ✅ | URL Redis (ex: \`redis://localhost:6379\`) |
| \`JWT_PRIVATE_KEY\` | ✅ | Chave privada RS256 em formato PEM |
| \`JWT_PUBLIC_KEY\` | ✅ | Chave pública RS256 correspondente |
| \`ACCESS_TOKEN_TTL\` | — | Padrão: \`900\` (15 min, em segundos) |
| \`REFRESH_TOKEN_TTL\` | — | Padrão: \`604800\` (7 dias, em segundos) |
| \`GOOGLE_CLIENT_ID\` | — | Necessário para OAuth Google |
| \`GOOGLE_CLIENT_SECRET\` | — | Necessário para OAuth Google |
| \`GITHUB_CLIENT_ID\` | — | Necessário para OAuth GitHub |
| \`GITHUB_CLIENT_SECRET\` | — | Necessário para OAuth GitHub |
| \`SMTP_URL\` | ✅ | URL do servidor SMTP para emails transacionais |
| \`APP_BASE_URL\` | ✅ | URL base da aplicação (usado nos links de email) |

## Rodando localmente

\`\`\`bash
# 1. Suba as dependências via Docker Compose
docker compose up -d postgres redis

# 2. Instale dependências
pnpm install

# 3. Rode as migrations
pnpm migration:run

# 4. Inicie em modo desenvolvimento
pnpm dev
\`\`\`

O serviço estará disponível em \`http://localhost:4001\`.

> Para gerar um par de chaves RS256 para desenvolvimento local: \`openssl genrsa -out private.pem 2048 && openssl rsa -in private.pem -pubout -out public.pem\`

## Testes

\`\`\`bash
# Unitários
pnpm test

# Integração (requer Postgres + Redis via Docker)
pnpm test:e2e

# Cobertura
pnpm test:cov
\`\`\`

A cobertura mínima exigida no CI é **80%** para branches e funções. O pipeline falha abaixo desse limiar.

## FAQ

**Posso usar o \`access_token\` como \`refresh_token\`?** Não. São tokens com estruturas e TTLs diferentes. O \`access_token\` não contém os dados necessários para renovação segura.

**O que acontece se o Redis ficar indisponível?** A validação de tokens ainda funciona (a assinatura JWT é verificada localmente). O que falha é a checagem da blacklist — nesse caso o serviço rejeita todas as requisições por segurança (fail-closed).

**Como rotacionar as chaves JWT sem downtime?** Publique a nova chave pública no JWKS antes de começar a assinar com a nova chave privada. Os serviços consumidores buscam o JWKS com cache de 1 hora — aguarde esse período antes de remover a chave antiga.`,
}

export function getProjectDocumentationContent(slug: string) {
  return PROJECT_DOCUMENTATION_CONTENT[slug]
}
