# __PROJECT_NAME__

Elymono full-stack SaaS starter: Elysia API (@elymono/core), Next.js web app,
SQLite + Drizzle database package, and a shared Tailwind/shadcn-style UI package.

```text
apps/
├── api/        Elysia API (@app/api)
│   ├── config/         default / development / production configuration
│   └── src/
│       ├── app.ts      composition root (logger, db, auth, tenancy, me)
│       ├── migrate.ts  applies Drizzle migrations from apps/api/drizzle
│       └── modules/
│           ├── hello/    greeting example
│           ├── auth/     GET /api/me (session lookup)
│           └── tenancy/  organizations, members, invitations
└── web/        Next.js web app (@app/web)
    ├── app/(auth)/       /login, /register
    └── app/(app)/        /dashboard, /orgs, /settings (session-guarded)
packages/
├── db/         @stack/db — Drizzle schema (users, sessions, accounts,
│               verifications, organizations, memberships, invitations)
└── ui/         @stack/ui — Tailwind theme + shadcn-style components
```

## Scripts

| Command | Description |
|---|---|
| `bun dev` | Start API (port 3000) and web (port 3100) in watch mode |
| `bun gen` | Regenerate derived files (`--check` to verify) |
| `bun migrate` | Generate Drizzle migrations and apply them |
| `bun run --cwd packages/db generate` | Generate Drizzle migrations only (run from `packages/db`) |
| `bun doctor` | Check project health |
| `bun build` | Build for production |
| `bun test` | Run tests |
| `bun x tsc --noEmit` | Typecheck |

## First run

1. Copy `apps/api/.env.example` to `apps/api/.env` and set `AUTH_SECRET`.
2. `bun install`
3. `bun migrate` — creates `data/app.db` and applies the schema in
   `packages/db/src/schema`.
4. `bun dev` — API at http://localhost:3000, web at http://localhost:3100.
5. Open http://localhost:3100/register and create an account.

## API endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/api/hello` | Greeting example (`?name=World`) |
| GET | `/api/me` | Current user from the Better Auth session |
| POST | `/api/auth/*` | Better Auth routes (sign-in, sign-up, sign-out, session) |
| GET | `/api/tenancy/orgs` | Organizations the signed-in user belongs to |
| POST | `/api/tenancy/orgs` | Create an organization (`{ name }`) |
| GET | `/api/tenancy/orgs/:id` | One organization |
| PATCH | `/api/tenancy/orgs/:id` | Rename (owner/admin) |
| GET | `/api/tenancy/orgs/:id/members` | Members of an organization |
| POST | `/api/tenancy/orgs/:id/invitations` | Invite by email (owner/admin) |
