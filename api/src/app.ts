// src/app.ts — Composition root.
//
// Builds the module graph and returns the application handle. Nothing is
// started here: no listening socket, no process signal handler, no exit.
// That keeps the graph importable from tests without side effects.

import { defineApp, type AppHandle } from '@elysia-stack/core'
import { createLoggerModule, type LoggerConfig } from '@elysia-stack/logger'
import { AppConfigSchema } from './config/schema.js'
import { createHelloModule } from './modules/hello/index.js'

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

export function createApp(): AppHandle {
  const LoggerModule = createLoggerModule({
    level: resolveLogLevel(),
    scope: ['api'],
  })

  const HelloModule = createHelloModule(LoggerModule)

  return defineApp({
    modules: [LoggerModule, HelloModule],

    // Core loads config/default.ts, merges config/<NODE_ENV>.ts, applies the
    // SERVER_PORT / SERVER_HOST environment overrides and validates the
    // result against the schema. configDir is resolved from the process cwd.
    configOptions: {
      configDir: './config',
      schema: AppConfigSchema,
    },
  })
}
