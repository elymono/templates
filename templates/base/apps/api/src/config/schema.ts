// src/config/schema.ts — Configuration shape and validation.
//
// The schema is passed to defineApp({ configOptions: { schema } }) and
// validated by Core against the merged configuration. A mismatch aborts
// startup with a ConfigValidationError.

import { t } from 'elysia'

export const AppConfigSchema = t.Object({
  server: t.Optional(
    t.Object({
      port: t.Optional(t.Number({ minimum: 0, maximum: 65535 })),
      host: t.Optional(t.String()),
    }),
  ),
  hello: t.Optional(
    t.Object({
      greeting: t.Optional(t.String()),
    }),
  ),
  web: t.Optional(
    t.Object({
      origin: t.Optional(t.String()),
    }),
  ),
  database: t.Optional(
    t.Object({
      url: t.Optional(t.String()),
    }),
  ),
})

/**
 * Typed view of the configuration. Core registers the merged config in the
 * container under the key 'app.config'; providers receive it as a dependency.
 */
export interface AppConfig {
  server?: {
    port?: number
    host?: string
  }
  hello?: {
    greeting?: string
  }
  web?: {
    origin?: string
  }
  database?: {
    url?: string
  }
}

/** Container key under which Core registers the merged configuration. */
export const APP_CONFIG_KEY = 'app.config'
