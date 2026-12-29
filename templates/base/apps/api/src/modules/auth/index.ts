// src/modules/auth/index.ts — Current-user endpoint on top of @elymono/auth.
//
// The Better Auth handler itself is mounted by the AuthModule (see app.ts);
// this module only adds the `/api/me` route the web shell reads to decide
// whether to show the app or redirect to the sign-in page.

import { defineModule, type AppModule } from '@elymono/core'
import { Elysia } from 'elysia'
import { AUTH_INSTANCE_KEY } from '@elymono/auth'
import { resolve } from '../../shared/di.js'

interface SessionApi {
  api: {
    getSession(input: { headers: Headers }): Promise<{
      user?: { id: string; name?: string | null; email: string; image?: string | null }
    } | null>
  }
}

export function createMeModule(authModule: AppModule): AppModule {
  return defineModule({
    name: 'auth-me',
    imports: [authModule],
    routes: () =>
      new Elysia({ name: 'auth-me' }).get('/api/me', async (ctx) => {
        const auth = resolve<SessionApi>(ctx, AUTH_INSTANCE_KEY)
        const session = await auth.api.getSession({ headers: ctx.request.headers })
        const user = session?.user
        return {
          user: user
            ? { id: user.id, name: user.name ?? null, email: user.email, image: user.image ?? null }
            : null,
        }
      }),
  })
}
