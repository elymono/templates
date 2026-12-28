// src/shared/di.ts — Request-scoped dependency resolution.
//
// Elysia-Stack decorates the Elysia handler context with `di.scope`, the
// InferDI scope created for the current request. Resolving through it —
// rather than capturing instances in module scope — keeps services per
// application and lets Core own their lifetime.

export interface DiScope {
  get(key: string): unknown
}

export interface DiContext {
  di: { scope: DiScope }
}

/**
 * Resolve a provider from the current request scope.
 *
 * The context is typed as `unknown` because Elysia's generated context type
 * does not structurally expose `di`; this is the single place where the
 * framework guarantee is asserted.
 */
export function resolve<T>(ctx: unknown, key: string): T {
  return (ctx as DiContext).di.scope.get(key) as T
}
