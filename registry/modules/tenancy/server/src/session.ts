// Session helper for module routes.
//
// `@elymono/auth` ships `/api/auth/*`; modules read the current user through
// the Better Auth instance registered under AUTH_INSTANCE_KEY.

export interface SessionApi {
  api: {
    getSession(input: { headers: Headers }): Promise<{
      user?: { id: string; name?: string | null; email: string }
    } | null>
  }
}
