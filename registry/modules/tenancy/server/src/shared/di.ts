// Request-scoped dependency resolution for module packages.
//
// Elymono decorates the Elysia handler context with `di.scope`, the InferDI
// scope created for the current request.

export interface DiScope {
  get(key: string): unknown
  getAsync(key: string): Promise<unknown>
}

export interface DiContext {
  di: { scope: DiScope }
}

export function resolve<T>(ctx: unknown, key: string): T {
  return (ctx as DiContext).di.scope.get(key) as T
}

export async function resolveAsync<T>(ctx: unknown, key: string): Promise<T> {
  return (await (ctx as DiContext).di.scope.getAsync(key)) as T
}
