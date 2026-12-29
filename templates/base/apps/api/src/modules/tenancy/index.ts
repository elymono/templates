// src/modules/tenancy/index.ts — Organizations, memberships and invitations.
//
// Every user gets a personal organization on first use (see
// packages/db/src/server.ts::ensurePersonalOrg). Members can create more
// organizations and invite teammates.

import { defineModule, defineProvider, type AppModule } from '@elymono/core'
import { Elysia, t } from 'elysia'
import { and, eq } from 'drizzle-orm'
import { DB_KEY, schema, type Db } from '@stack/db'
import {
  ensurePersonalOrg,
  generateId,
  getMembershipsForUser,
  listMembers,
  slugify,
  type OrgSummary,
} from '@stack/db/server'
import { AUTH_INSTANCE_KEY } from '@elymono/auth'
import { resolve } from '../../shared/di.js'

const { invitations, memberships, organizations } = schema

export const TENANCY_SERVICE_KEY = 'tenancy.service'

const OrgRoleSchema = t.Union([t.Literal('owner'), t.Literal('admin'), t.Literal('member')])
const CreateOrgBody = t.Object({ name: t.String({ minLength: 1, maxLength: 120 }) })
const UpdateOrgBody = t.Object({ name: t.String({ minLength: 1, maxLength: 120 }) })
const InviteBody = t.Object({
  email: t.String({ format: 'email', maxLength: 255 }),
  role: t.Optional(OrgRoleSchema),
})

export interface SessionUser {
  id: string
  name: string | null
  email: string
}

export interface TenancyService {
  currentUser(headers: Headers): Promise<SessionUser | null>
  listOrgs(user: SessionUser): Promise<OrgSummary[]>
  createOrg(user: SessionUser, name: string): Promise<OrgSummary>
  getOrg(orgId: string, user: SessionUser): Promise<{ org: OrgSummary } | null>
  updateOrg(orgId: string, user: SessionUser, name: string): Promise<{ org: OrgSummary } | null>
  listMembers(orgId: string, user: SessionUser): Promise<{ members: Awaited<ReturnType<typeof listMembers>> } | null>
  createInvitation(orgId: string, user: SessionUser, email: string, role: OrgSummary['role']): Promise<{ id: string; email: string; token: string } | null>
}

/**
 * Shape Core guarantees for a synchronous factory resolver: it exposes the
 * dependencies listed in `deps` and nothing else.
 */
interface FactoryResolver {
  get(key: string): unknown
}

export const tenancyServiceProvider = defineProvider({
  key: TENANCY_SERVICE_KEY,
  deps: [DB_KEY, AUTH_INSTANCE_KEY],
  scope: 'singleton',
  useFactory: (resolver) => {
    const { get } = resolver as FactoryResolver
    const db = get(DB_KEY) as Db
    const auth = get(AUTH_INSTANCE_KEY) as {
      api: { getSession(input: { headers: Headers }): Promise<{ user?: { id: string; name?: string | null; email: string } } | null> }
    }

    async function membershipOf(orgId: string, userId: string) {
      const [row] = await db
        .select()
        .from(memberships)
        .where(and(eq(memberships.orgId, orgId), eq(memberships.userId, userId)))
        .limit(1)
      return row ?? null
    }

    function toSummary(
      row: typeof organizations.$inferSelect,
      role: OrgSummary['role'],
      memberCount: number
    ): OrgSummary {
      return {
        id: row.id,
        name: row.name,
        slug: row.slug,
        personal: row.personal,
        role,
        memberCount,
      }
    }

    const service: TenancyService = {
      async currentUser(headers) {
        const session = await auth.api.getSession({ headers })
        const user = session?.user
        return user ? { id: user.id, name: user.name ?? null, email: user.email } : null
      },

      async listOrgs(user) {
        await ensurePersonalOrg(db, user.id, user.name ?? user.email.split('@')[0] ?? 'User')
        return getMembershipsForUser(db, user.id)
      },

      async createOrg(user, name) {
        const id = generateId()
        const now = new Date()
        const trimmed = name.trim()
        const slug = `${slugify(trimmed)}-${id.slice(0, 8)}`

        await db.insert(organizations).values({
          id,
          name: trimmed,
          slug,
          personal: false,
          createdAt: now,
          updatedAt: now,
        })
        await db.insert(memberships).values({
          id: generateId(),
          orgId: id,
          userId: user.id,
          role: 'owner',
          createdAt: now,
        })

        return { id, name: trimmed, slug, personal: false, role: 'owner', memberCount: 1 }
      },

      async getOrg(orgId, user) {
        const [row] = await db
          .select()
          .from(organizations)
          .where(eq(organizations.id, orgId))
          .limit(1)
        if (!row) return null
        const member = await membershipOf(orgId, user.id)
        if (!member) return null
        return { org: toSummary(row, member.role, 1) }
      },

      async updateOrg(orgId, user, name) {
        const member = await membershipOf(orgId, user.id)
        if (!member || (member.role !== 'owner' && member.role !== 'admin')) return null

        await db
          .update(organizations)
          .set({ name: name.trim(), updatedAt: new Date() })
          .where(eq(organizations.id, orgId))

        const [row] = await db
          .select()
          .from(organizations)
          .where(eq(organizations.id, orgId))
          .limit(1)
        return row ? { org: toSummary(row, member.role, 1) } : null
      },

      async listMembers(orgId, user) {
        const member = await membershipOf(orgId, user.id)
        if (!member) return null
        return { members: await listMembers(db, orgId) }
      },

      async createInvitation(orgId, user, email, role) {
        const member = await membershipOf(orgId, user.id)
        if (!member || (member.role !== 'owner' && member.role !== 'admin')) return null

        const id = generateId()
        const token = crypto.randomUUID().replace(/-/g, '')
        const normalized = email.toLowerCase()
        await db.insert(invitations).values({
          id,
          orgId,
          email: normalized,
          role,
          token,
          invitedBy: user.id,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        })
        return { id, email: normalized, token }
      },
    }

    return service
  },
})

export function createTenancyModule(authModule: AppModule): AppModule {
  return defineModule({
    name: 'tenancy',

    // Ensure the auth instance provider (AUTH_INSTANCE_KEY) is registered
    // before this module's provider is created.
    imports: [authModule],

    providers: [tenancyServiceProvider],
    routes: () => createTenancyRoutes(),
  })
}

function createTenancyRoutes() {
  const ROUTE = '/api/tenancy'

  const unauthorized = { error: 'Unauthorized', status: 401 as const }
  const forbidden = { error: 'Forbidden', status: 403 as const }
  const notFound = { error: 'Not found', status: 404 as const }

  return new Elysia({ name: 'tenancy' })
    .get(`${ROUTE}/orgs`, async (ctx) => {
      const service = resolve<TenancyService>(ctx, TENANCY_SERVICE_KEY)
      const user = await service.currentUser(ctx.request.headers)
      if (!user) return unauthorized
      return { orgs: await service.listOrgs(user) }
    })

    .post(`${ROUTE}/orgs`, { body: CreateOrgBody }, async (ctx) => {
      const service = resolve<TenancyService>(ctx, TENANCY_SERVICE_KEY)
      const user = await service.currentUser(ctx.request.headers)
      if (!user) return unauthorized
      return { org: await service.createOrg(user, ctx.body.name) }
    })

    .get(`${ROUTE}/orgs/:id`, async (ctx) => {
      const service = resolve<TenancyService>(ctx, TENANCY_SERVICE_KEY)
      const user = await service.currentUser(ctx.request.headers)
      if (!user) return unauthorized
      const found = await service.getOrg(ctx.params.id, user)
      return found ?? notFound
    })

    .patch(`${ROUTE}/orgs/:id`, { body: UpdateOrgBody }, async (ctx) => {
      const service = resolve<TenancyService>(ctx, TENANCY_SERVICE_KEY)
      const user = await service.currentUser(ctx.request.headers)
      if (!user) return unauthorized
      const updated = await service.updateOrg(ctx.params.id, user, ctx.body.name)
      return updated ?? forbidden
    })

    .get(`${ROUTE}/orgs/:id/members`, async (ctx) => {
      const service = resolve<TenancyService>(ctx, TENANCY_SERVICE_KEY)
      const user = await service.currentUser(ctx.request.headers)
      if (!user) return unauthorized
      const found = await service.listMembers(ctx.params.id, user)
      return found ?? forbidden
    })

    .post(`${ROUTE}/orgs/:id/invitations`, { body: InviteBody }, async (ctx) => {
      const service = resolve<TenancyService>(ctx, TENANCY_SERVICE_KEY)
      const user = await service.currentUser(ctx.request.headers)
      if (!user) return unauthorized
      const created = await service.createInvitation(
        ctx.params.id,
        user,
        ctx.body.email,
        ctx.body.role ?? 'member'
      )
      return created ? { invitation: created } : forbidden
    })
}
