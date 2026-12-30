// src/modules/hello/hello.routes.ts — HTTP routes.
//
// Routes stay thin: they resolve the service from the request scope and
// translate HTTP into service calls. No instance is captured in a closure,
// so the module can be instantiated more than once without sharing state.

import { Elysia } from 'elysia'
import { Type } from '@elymono/schema'
import { useLogger } from '@elymono/logger'
import { resolve } from '../../shared/di.js'
import { HELLO_SERVICE_KEY, type HelloService } from './hello.service.js'

const HelloQuerySchema = Type.Object({
  name: Type.Optional(Type.String()),
})

export function createHelloRoutes() {
  return new Elysia({ name: 'hello' })
    .get('/api/hello', { query: HelloQuerySchema }, (ctx) => {
      const service = resolve<HelloService>(ctx, HELLO_SERVICE_KEY)

      // Request-scoped wide event. It accumulates context and is emitted
      // once by the logger module's middleware when the response is sent.
      useLogger().set({ module: 'hello', name: ctx.query.name ?? null })

      return { message: service.greet(ctx.query.name) }
    })

    .get('/health', () => ({ status: 'ok' as const }))
}
