# Elymono Templates

Official project templates and module registry for [`@elymono/create-stack`](https://github.com/elymono/elymono).

## Layout

```text
templates/
└── base/          Full-stack skeleton (apps/api, apps/web, packages/db, packages/ui, deploy/)
registry/
├── index.json     Module and stack index
├── modules/       Feature modules (<name>/module.json + contract/server/web)
├── providers/     Provider modules (<name>/module.json)
└── stacks/        Starter definitions (api, saas)
elymono.stack.json  Root index: template metadata and starter list
```

`elymono.stack.json` is the root index read by the CLI. It maps each template
id to its directory (`dir`, relative to the repo root) plus display metadata,
and lists the available stacks.

## Usage

```bash
bun create @elymono/stack my-app --template base
```

The CLI clones this repository (shallow) into `~/.cache/elymono/templates`
and resolves the template directory from `elymono.stack.json`.

## Adding a template

1. Add `templates/<id>/` with its files.
2. Register it in `elymono.stack.json` under `templates` with `name`,
   `description`, `defaultProjectName`, `notes`, and `dir`.

Use `__PROJECT_NAME__` as the placeholder for the generated project's name.
Each app extends `@elymono/tsconfig/base.json` (no copied `tsconfig.base.json`).

Official `@elymono/*` dependencies use a caret range (`^0.1.0`) so any
later patch/minor publish installs without editing templates. Third-party deps
stay exact. No `file:` references.
