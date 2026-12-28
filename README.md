# Elysia-Stack Templates

Official project templates for [`@elysia-stack/cli`](https://github.com/Elysia-Stack/elysia-stack).

## Layout

```text
templates/
└── api/      Minimal API with Core, config and health check
```

Each top-level directory is one template. The `<id>` is the directory name (`api`).
Metadata (display name, description, notes) lives in `template.json`.

## Usage

```bash
elysia-stack create my-app --template api
```

## Adding a template

Create `api/<id>/` with a `package.json`, `src/`, `config/` and `tsconfig.json`,
plus an optional `template.json`:

```json
{
  "name": "API Starter",
  "description": "Minimal API with Core, config and health check",
  "defaultProjectName": "my-api",
  "notes": []
}
```

Use `__PROJECT_NAME__` as the placeholder for the generated project's name.

Keep template dependency versions exact (no `^`, `~`, `latest` or `file:`).
