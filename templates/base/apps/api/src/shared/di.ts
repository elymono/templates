// src/shared/di.ts — Request-scoped dependency resolution.
//
// Elymono decorates the Elysia handler context with `di.scope`, the
// InferDI scope created for the current request. Resolving through it —
// rather than capturing instances in module scope — keeps services per
// application and lets Core own their lifetime.

export interface DiScope {
  get(key: string): unknown
  getAsync(key: string): Promise<unknown>
}

export interface DiContext {
  di: { scope: DiScope }
}

/**
 * Resolve a provider from the current request scope (synchronously).
 * Use getAsync when the provider was registered with useAsyncFactory.
 */
export function resolve<T>(ctx: unknown, key: string): T {
  return (ctx as DiContext).di.scope.get(key) as T
}

/** Resolve a provider from the current request scope asynchronously. */
export async function resolveAsync<T>(ctx: unknown, key: string): Promise<T> {
  return (await (ctx as DiContext).di.scope.getAsync(key)) as T
}
