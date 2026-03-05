# Telecom Study + Quiz (Next.js + Prisma)

Site completo para estudar **Backbone, OSPF, MPLS, BGP, SFP/Óptica e SFTP** com um **quiz interativo**.

## Stack

- **Front-end**: Next.js (App Router) + React
- **Back-end**: Next.js Route Handlers (`app/api/*`)
- **Banco**: SQLite + Prisma ORM

## Rodando localmente

### 1) Requisitos

- Node.js 20+ (recomendado)
- npm (ou pnpm/yarn)

### 2) Instalação

```bash
npm install
```

> Dica: se você alterou o schema do Prisma ou clonou o projeto limpo, rode também:

```bash
npx prisma generate
```

### 3) Configurar banco

Copie o arquivo de ambiente:

```bash
cp .env.example .env
```

No Windows (PowerShell):

```powershell
copy .env.example .env
```

Crie a primeira migration e gere o client:

```bash
npx prisma migrate dev --name init
```

Popule o banco com o **banco de questões** (`data/questions.json`):

```bash
npm run prisma:seed
```

### 4) Subir o projeto

```bash
npm run dev
```

Acesse:

- Conteúdo: `http://localhost:3000/study`
- Quiz: `http://localhost:3000/quiz`
- Resultados: `http://localhost:3000/attempts`
- Dashboard: `http://localhost:3000/dashboard`

## UX/UI

- Paleta nova “Midnight Fiber” (tema escuro mais harmonioso) + toggle para tema claro.
- Foco visível (keyboard) e feedback de erro/estado.
- Quiz em modo “uma pergunta por vez” + barra de progresso + revisão final.
- Modo **Simulado**, **Prática** e **Revisar erradas**.

## Como adicionar mais perguntas

Edite `data/questions.json` (formato simples) e rode:

```bash
npm run prisma:seed
```

> O seed é **idempotente**: ele faz upsert por um slug/hash do conteúdo.
> Ele não apaga suas tentativas (progresso).

## Estrutura do projeto

- `app/` páginas e rotas (App Router)
- `app/api/` API (Route Handlers)
- `prisma/` schema do banco
- `data/questions.json` banco de questões (fonte)
- `scripts/seed.mjs` seed do banco

## Observações de didática

- O quiz entrega feedback com explicação (boa prática para retenção — “retrieval practice / testing effect”).
- Erros e estados são exibidos com clareza (boa prática de acessibilidade em formulários).


