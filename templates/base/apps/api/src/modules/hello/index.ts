// src/modules/hello/index.ts — Application Module.
//
// A module bundles providers, routes and lifecycle hooks, and declares the
// modules it depends on. Core sorts modules by `imports` before registering
// anything.

import { defineModule, type AppModule } from '@elysia-stack/core'
import { helloServiceProvider } from './hello.service.js'
import { createHelloRoutes } from './hello.routes.js'

export function createHelloModule(loggerModule: AppModule): AppModule {
  return defineModule({
    name: 'hello',

    // Declaring the dependency makes Core initialize the logger module
    // first, so its global Elysia hooks are installed before these routes
    // are registered.
    imports: [loggerModule],

    providers: [helloServiceProvider],
    routes: createHelloRoutes,
  })
}

export { HELLO_SERVICE_KEY, type HelloService } from './hello.service.js'
