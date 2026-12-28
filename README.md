# Elysia-Stack Templates

Official project templates for [`@elysia-stack/cli`](https://github.com/Elysia-Stack/elysia-stack).

## Layout

```text
templates/
└── api/      Minimal API with Core, config and health check
```

Each top-level directory is one template. The `<id>` is the directory name (`api`).

## Usage

```bash
elysia-stack create my-app --template api
```

## Adding a template

Create `templates/<id>/` with a `package.json`, `src/`, `config/` and `tsconfig.json`.
Use `__PROJECT_NAME__` as the placeholder for the generated project's name.

Keep template dependency versions exact (no `^`, `~`, `latest` or `file:`).
