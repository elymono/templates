// src/app.ts — Composition root.
//
// Builds the module graph and returns the application handle. Nothing is
// started here: no listening socket, no process signal handler, no exit.
// That keeps the graph importable from tests without side effects.
//
// Business modules are NOT defined in this template. They are installed as
// separate module packages (`elymono add <name>`) into `modules/<name>/` and
// aggregated by `elymono gen` into `src/modules.gen.ts`.

import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineApp, defineModule, defineProvider, type AppHandle, type AppModule } from '@elymono/core'
import { createLoggerModule, type LoggerConfig } from '@elymono/logger'
import { createAuthModule } from '@elymono/auth'
import { DB_KEY, createDatabase, runMigrations, type CreateDatabaseResult } from '@stack/db'
import { AppConfigSchema } from './config/schema.js'
import { createHelloModule } from './modules/hello/index.js'
import { modules as installedModules } from './modules.gen.js'

type LogLevel = NonNullable<LoggerConfig['level']>

const LOG_LEVELS = new Set<string>(['trace', 'debug', 'info', 'warn', 'error', 'silent'])

/**
 * Log level from LOG_LEVEL. Unset falls back to the logger module's own
 * default (info in production, debug otherwise).
 */
function resolveLogLevel(): LogLevel | undefined {
  const raw = process.env.LOG_LEVEL
  if (raw === undefined || raw === '') return undefined

  if (LOG_LEVELS.has(raw)) return raw as LogLevel

  console.warn(`[app] ignoring invalid LOG_LEVEL "${raw}"`)
  return undefined
}

/**
 * Database module: opens the SQLite connection once, runs the migrations in
 * `drizzle/` at startup when present, and registers the Drizzle instance
 * under DB_KEY. `elymono migrate` generates migrations from packages/db.
 */
function createDbModule(database: CreateDatabaseResult): AppModule {
  const migrationsFolder = resolve(import.meta.dir, '../drizzle')

  return defineModule({
    name: 'database',
    providers: [
      defineProvider({
        key: DB_KEY,
        useValue: database.db,
      }),
    ],
    onInit: async () => {
      if (existsSync(migrationsFolder)) {
        await runMigrations(database.db, migrationsFolder)
      }
    },
    onClose: () => {
      database.close()
    },
  })
}

export function createApp(): AppHandle<any> {
  const LoggerModule = createLoggerModule({
    level: resolveLogLevel(),
    scope: ['api'],
  })

  const HelloModule = createHelloModule(LoggerModule)

  // Shared SQLite connection: the Drizzle instance serves business tables,
  // the raw handle serves Better Auth with the same file.
  const database = createDatabase()
  const webOrigin = process.env.WEB_ORIGIN ?? 'http://localhost:3100'

  const AuthModule = createAuthModule({
    options: {
      secret: process.env.AUTH_SECRET ?? 'development-secret-change-me-32chars-min',
      database: database.sqlite,
      emailAndPassword: { enabled: true },
      baseURL: webOrigin,
      trustedOrigins: [webOrigin],
    },
    // Table creation is owned by packages/db migrations (apps/api/drizzle).
    autoMigrate: false,
  })

  const DbModule = createDbModule(database)

  // Installed module packages (see modules.gen.ts). Each is an AppModule
  // produced by `elymono add`, carrying its own providers and routes.
  const moduleGraph: AppModule[] = [AuthModule, ...installedModules]

  return defineApp({
    modules: [LoggerModule, HelloModule, DbModule, ...moduleGraph],

    // Core loads config/default.ts, merges config/<NODE_ENV>.ts, applies the
    // SERVER_PORT / SERVER_HOST environment overrides and validates the
    // result against the schema. configDir is resolved from the process cwd.
    configOptions: {
      configDir: './config',
      schema: AppConfigSchema,
    },
  })
}
