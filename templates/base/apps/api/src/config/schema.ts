// src/config/schema.ts — Configuration shape and validation.
//
// The schema is passed to defineApp({ configOptions: { schema } }) and
// validated by Core against the merged configuration. A mismatch aborts
// startup with a ConfigValidationError.

import { Type } from '@elymono/schema'

export const AppConfigSchema = Type.Object({
  server: Type.Optional(
    Type.Object({
      port: Type.Optional(Type.Number({ minimum: 0, maximum: 65535 })),
      host: Type.Optional(Type.String()),
    }),
  ),
  hello: Type.Optional(
    Type.Object({
      greeting: Type.Optional(Type.String()),
    }),
  ),
  web: Type.Optional(
    Type.Object({
      origin: Type.Optional(Type.String()),
    }),
  ),
  database: Type.Optional(
    Type.Object({
      url: Type.Optional(Type.String()),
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
