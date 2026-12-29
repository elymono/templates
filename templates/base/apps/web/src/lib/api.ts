// Server-side API client.
//
// The browser talks to the API through Next's rewrite (/api/* -> API), so
// server components fetch the same paths against API_INTERNAL_URL and forward
// the visitor's cookie header to keep their session.
//
// Domain APIs (organizations, billing, ...) belong to module packages and
// live in `apps/web/src/modules/<module>/` once installed — not here.

export const API_URL = process.env.API_INTERNAL_URL ?? 'http://localhost:3000'

export interface SessionUser {
  id: string
  name: string | null
  email: string
  image?: string | null
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError }

export async function apiFetch<T>(
  path: string,
  init: RequestInit & { headers?: HeadersInit } = {}
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...init,
      cache: 'no-store',
      headers: {
        ...(init.body !== undefined ? { 'content-type': 'application/json' } : {}),
        ...(init.headers ?? {}),
      },
    })
    if (!res.ok) {
      return { ok: false, error: new ApiError(res.status, res.statusText) }
    }
    return { ok: true, data: (await res.json()) as T }
  } catch (err) {
    return { ok: false, error: new ApiError(0, err instanceof Error ? err.message : 'Network error') }
  }
}

/** `/api/me` is served by @elymono/auth itself (no module needed). */
export async function getSession(cookieHeader: string | null): Promise<SessionUser | null> {
  const result = await apiFetch<{ user: SessionUser | null }>('/api/me', {
    headers: cookieHeader ? { cookie: cookieHeader } : {},
  })
  return result.ok ? result.data.user : null
}
