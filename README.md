# Elymono Templates

Official project templates and module registry for [`@elymono/create-stack`](https://github.com/elymono/elymono).

## Layout

```text
templates/
└── base/          Full-stack skeleton (apps/api, apps/web, packages/db, packages/ui, deploy/)
registry/
├── index.json     Module and stack index (module entries point at elymono/modules via git source)
├── providers/     Provider modules (<name>/module.json)
└── stacks/        Starter definitions (api, saas)
elymono.stack.json  Root index: template metadata and starter list
```

Module source code lives in a separate repository,
[`elymono/modules`](https://github.com/elymono/modules) (`modules/<id>/`).
`registry/index.json` entries declare a `source`:

```json
{ "id": "tenancy",
  "source": { "type": "git", "repo": "https://github.com/elymono/modules.git",
              "path": "modules/tenancy", "ref": "main" } }
```

`elymono add <id>` clones/fetches that source and copies `modules/<id>/` into
the project.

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

## Adding a module

1. Add the module package under `elymono/modules/modules/<id>/` and push it.
2. Add an entry to `registry/index.json` with `source` pointing at the module
   directory in that repository and the desired git ref.
3. Add the id to a stack in `elymono.stack.json` (and `registry/index.json`).

Official `@elymono/*` dependencies use a caret range (`^0.1.0`) so any
later patch/minor publish installs without editing templates. Third-party deps
stay exact. No `file:` references.
