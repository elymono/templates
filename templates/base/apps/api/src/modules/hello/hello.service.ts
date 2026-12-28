// src/modules/hello/hello.service.ts — Provider definition.
//
// The service depends on the merged configuration and on the application
// logger, both resolved from the container. It is registered as a singleton
// and released by the container on shutdown through Symbol.asyncDispose.

import { defineProvider } from '@elysia-stack/core'
import { LOGGER_KEY, type Logger } from '@elysia-stack/logger'
import { APP_CONFIG_KEY, type AppConfig } from '../../config/schema.js'

export const HELLO_SERVICE_KEY = 'hello.service'

export interface HelloService {
  greet(name?: string): string
  [Symbol.asyncDispose](): Promise<void>
}

/**
 * Shape Core guarantees for a synchronous factory resolver: it exposes the
 * dependencies listed in `deps` and nothing else.
 */
interface FactoryResolver {
  get(key: string): unknown
}

export const helloServiceProvider = defineProvider({
  key: HELLO_SERVICE_KEY,
  deps: [APP_CONFIG_KEY, LOGGER_KEY],
  scope: 'singleton',

  useFactory: (resolver) => {
    const { get } = resolver as FactoryResolver
    const config = get(APP_CONFIG_KEY) as AppConfig
    const logger = get(LOGGER_KEY) as Logger

    const greeting = config.hello?.greeting ?? 'Hello'
    logger.debug(`[hello] service created (greeting="${greeting}")`)

    return {
      greet(name?: string): string {
        return name === undefined ? `${greeting}!` : `${greeting}, ${name}!`
      },

      // Core disposes the root container on app.close(), which releases
      // every resolved provider implementing the dispose protocol.
      [Symbol.asyncDispose](): Promise<void> {
        logger.info('[hello] service disposed')
        return Promise.resolve()
      },
    } satisfies HelloService
  },
})
