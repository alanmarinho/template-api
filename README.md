# API Template - TypeScript, Express, Prisma

Este projeto é um template para criação de APIs utilizando TypeScript, Express, Prisma ORM.

## Principais Tecnologias
- [TypeScript](https://www.typescriptlang.org/)
- [Express](https://expressjs.com/)
- [Prisma ORM](https://www.prisma.io/)
- [Pino](https://getpino.io/) para logs
- [Zod](https://zod.dev/) para validações
- [dotenv](https://github.com/motdotla/dotenv) para variáveis de ambiente

## Estrutura de Pastas

- `src/` - Código-fonte da API
- `prisma/` - Schema e migrations do banco de dados
- `src/controllers/` - Controllers das rotas
- `src/routes/` - Definição das rotas
- `src/middlewares/` - Middlewares customizados
- `src/utils/` - Utilitários e helpers
- `src/types/` - Tipos e definições globais

## Scripts

- `npm run dev` - Inicia a API em modo desenvolvimento (hot reload)
- `npm run build` - Compila o projeto para a pasta dist
- `npm start` - Executa a versão compilada

## Configuração

1. Copie o arquivo `.env.example` para `.env` e configure as variáveis de ambiente necessárias.
2. Instale as dependências:
	```sh
	npm install
	```
3. Gere o client do Prisma:
	```sh
	npx prisma generate
	```
4. Execute as migrations:
	```sh
	npx prisma migrate deploy
	```
5. Inicie a API:
	```sh
	npm run dev
	```

## Observações
- O template já inclui exemplos de autenticação, rate limit, CORS e logging estruturado.
- Adapte o schema.prisma conforme a necessidade do seu projeto.
- Siga as boas práticas de organização sugeridas para facilitar a manutenção e escalabilidade.

