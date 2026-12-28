# __PROJECT_NAME__

Elysia-Stack full-stack project.

```text
apps/
├── api/        Elysia API (@app/api)
└── web/        Next.js web app (@app/web)
packages/
├── db/         Generated database package (@stack/db)
└── ui/         Shared UI components (@stack/ui)
modules/        Installed feature modules
deploy/         compose.yaml, helm chart
elysia.stack.json   project selection
elysia.lock.json    installed modules and integrity
```

## Scripts

| Command | Description |
|---|---|
| `bun dev` | Start API, worker and web in watch mode |
| `bun gen` | Regenerate derived files (`--check` to verify) |
| `bun migrate` | Generate and run database migrations |
| `bun doctor` | Check project health |
| `bun build` | Build for production |
| `bun test` | Run module tests |
| `bun x tsc --noEmit` | Typecheck |
