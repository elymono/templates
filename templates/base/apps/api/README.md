# __PROJECT_NAME__

A minimal [Elysia-Stack](https://github.com/eastgold15/elysia-stack) API.

## Commands

```bash
bun install
bun run dev        # start with hot reload
bun run typecheck  # tsc --noEmit
bun run build      # bundle to dist/
bun run start      # run the production build
```

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/hello` | Greeting from the `hello` module. `?name=World` personalises it |
| GET | `/health` | Health check |

## Layout

```text
src/
├── index.ts              process entry — listen, signals, shutdown
├── app.ts                composition root — builds the module graph
├── config/schema.ts      configuration shape and TypeBox validation
├── shared/di.ts          request-scoped provider resolution
└── modules/hello/
    ├── index.ts          module definition
    ├── hello.service.ts  provider (config + logger injected)
    └── hello.routes.ts   routes

config/
├── default.ts            base configuration
├── development.ts        merged over default.ts when NODE_ENV=development
└── production.ts         merged over default.ts when NODE_ENV=production
```

## Configuration

Sources are merged lowest to highest priority:

1. Core built-in defaults — `server.port = 3000`, `server.host = '0.0.0.0'`
2. `config/default.ts`
3. `config/<NODE_ENV>.ts` — `NODE_ENV` defaults to `development`
4. Environment variables — `SERVER_PORT`, `SERVER_HOST` (also `PORT`, `HOST`)
5. `defineApp({ config })` — programmatic overrides, unused here

Objects are deep-merged; scalars and arrays are replaced. The merged result is
validated against `AppConfigSchema` before the server starts.

Copy `.env.example` to `.env` to set environment variables locally; Bun loads
it automatically.
