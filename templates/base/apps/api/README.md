# @app/api

Elysia API for __PROJECT_NAME__, built on `@elymono/core`.

```text
src/
├── index.ts              process entry — listen, signals, shutdown
├── app.ts                composition root — builds the module graph
├── migrate.ts            applies Drizzle migrations
├── config/schema.ts      configuration shape and TypeBox validation
├── shared/di.ts          request-scoped provider resolution
└── modules/
    ├── hello/            greeting example
    ├── auth/             GET /api/me
    └── tenancy/          organizations, memberships, invitations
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

Copy `.env.example` to `.env` to set environment variables locally; Bun loads
it automatically.
