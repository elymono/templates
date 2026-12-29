// Tenancy module — organizations, memberships and invitations.
//
// Installed into `modules/tenancy/` by `elymono add tenancy`. The module is a
// self-contained package: it owns its service, routes and contract, and only
// depends on the core providers (`db.drizzle`, `auth.instance`) registered by
// the host application.

import { defineModule, defineProvider, type AppModule } from '@elymono/core'
import { Elysia, t } from 'elysia'
import { and, count, eq } from 'drizzle-orm'
import { DB_KEY, schema, type Db } from '@stack/db'
import { AUTH_INSTANCE_KEY } from '@elymono/auth'
import { resolve } from './shared/di.js'

const { invitations, memberships, organizations, users } = schema

export const TENANCY_SERVICE_KEY = 'tenancy.service'

export type OrgRole = 'owner' | 'admin' | 'member'

export interface SessionUser {
  id: string
  name: string | null
  email: string
}

export interface OrgSummary {
  id: string
  name: string
  slug: string
  personal: boolean
  role: OrgRole
  memberCount: number
}

export interface OrgMember {
  userId: string
  name: string
  email: string
  role: OrgRole
}

export interface TenancyService {
  currentUser(headers: Headers): Promise<SessionUser | null>
  listOrgs(user: SessionUser): Promise<OrgSummary[]>
  createOrg(user: SessionUser, name: string): Promise<OrgSummary>
  getOrg(orgId: string, user: SessionUser): Promise<{ org: OrgSummary } | null>
  updateOrg(orgId: string, user: SessionUser, name: string): Promise<{ org: OrgSummary } | null>
  listMembers(orgId: string, user: SessionUser): Promise<{ members: OrgMember[] } | null>
  createInvitation(
    orgId: string,
    user: SessionUser,
    email: string,
    role: OrgRole,
  ): Promise<{ id: string; email: string; token: string } | null>
}

import type { SessionApi } from './session.js'

function generateId(): string {
  return crypto.randomUUID()
}

function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return base === '' ? 'org' : base
}

export const tenancyServiceProvider = defineProvider({
  key: TENANCY_SERVICE_KEY,
  deps: [DB_KEY, AUTH_INSTANCE_KEY],
  scope: 'singleton',
  useFactory: (resolver) => {
    const { get } = resolver as { get(key: string): unknown }
    const db = get(DB_KEY) as Db
    const auth = get(AUTH_INSTANCE_KEY) as SessionApi

    async function membershipOf(orgId: string, userId: string) {
      const [row] = await db
        .select()
        .from(memberships)
        .where(and(eq(memberships.orgId, orgId), eq(memberships.userId, userId)))
        .limit(1)
      return row ?? null
    }

    async function memberCount(orgId: string): Promise<number> {
      const [row] = await db
        .select({ value: count() })
        .from(memberships)
        .where(eq(memberships.orgId, orgId))
      return row?.value ?? 0
    }

    async function ensurePersonalOrg(user: SessionUser): Promise<void> {
      const [existing] = await db
        .select({ id: organizations.id })
        .from(memberships)
        .innerJoin(organizations, eq(memberships.orgId, organizations.id))
        .where(and(eq(memberships.userId, user.id), eq(organizations.personal, true)))
        .limit(1)
      if (existing) return

      const id = generateId()
      const now = new Date()
      const label = user.name?.trim() || user.email.split('@')[0] || 'User'
      await db.insert(organizations).values({
        id,
        name: `${label}'s workspace`,
        slug: `${slugify(label)}-${id.slice(0, 8)}`,
        personal: true,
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
    }

    const service: TenancyService = {
      async currentUser(headers) {
        const session = await auth.api.getSession({ headers })
        const user = session?.user
        return user ? { id: user.id, name: user.name ?? null, email: user.email } : null
      },

      async listOrgs(user) {
        await ensurePersonalOrg(user)
        const rows = await db
          .select({
            id: organizations.id,
            name: organizations.name,
            slug: organizations.slug,
            personal: organizations.personal,
            role: memberships.role,
          })
          .from(memberships)
          .innerJoin(organizations, eq(memberships.orgId, organizations.id))
          .where(eq(memberships.userId, user.id))

        const out: OrgSummary[] = []
        for (const row of rows) {
          out.push({ ...row, memberCount: await memberCount(row.id) })
        }
        return out
      },

      async createOrg(user, name) {
        const id = generateId()
        const now = new Date()
        const trimmed = name.trim()
        await db.insert(organizations).values({
          id,
          name: trimmed,
          slug: `${slugify(trimmed)}-${id.slice(0, 8)}`,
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
        return { id, name: trimmed, slug: `${slugify(trimmed)}-${id.slice(0, 8)}`, personal: false, role: 'owner', memberCount: 1 }
      },

      async getOrg(orgId, user) {
        const [row] = await db.select().from(organizations).where(eq(organizations.id, orgId)).limit(1)
        if (!row) return null
        const member = await membershipOf(orgId, user.id)
        if (!member) return null
        return {
          org: {
            id: row.id,
            name: row.name,
            slug: row.slug,
            personal: row.personal,
            role: member.role,
            memberCount: await memberCount(orgId),
          },
        }
      },

      async updateOrg(orgId, user, name) {
        const member = await membershipOf(orgId, user.id)
        if (!member || (member.role !== 'owner' && member.role !== 'admin')) return null
        await db
          .update(organizations)
          .set({ name: name.trim(), updatedAt: new Date() })
          .where(eq(organizations.id, orgId))
        const [row] = await db.select().from(organizations).where(eq(organizations.id, orgId)).limit(1)
        return row
          ? {
              org: {
                id: row.id,
                name: row.name,
                slug: row.slug,
                personal: row.personal,
                role: member.role,
                memberCount: await memberCount(orgId),
              },
            }
          : null
      },

      async listMembers(orgId, user) {
        const member = await membershipOf(orgId, user.id)
        if (!member) return null
        const rows = await db
          .select({
            userId: users.id,
            name: users.name,
            email: users.email,
            role: memberships.role,
          })
          .from(memberships)
          .innerJoin(users, eq(memberships.userId, users.id))
          .where(eq(memberships.orgId, orgId))
        return { members: rows }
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

const OrgRoleSchema = t.Union([t.Literal('owner'), t.Literal('admin'), t.Literal('member')])
const CreateOrgBody = t.Object({ name: t.String({ minLength: 1, maxLength: 120 }) })
const UpdateOrgBody = t.Object({ name: t.String({ minLength: 1, maxLength: 120 }) })
const InviteBody = t.Object({
  email: t.String({ format: 'email', maxLength: 255 }),
  role: t.Optional(OrgRoleSchema),
})

/** Routes contributed by the module. Imported by the host app's module list. */
export function createTenancyRoutes() {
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

    .post(
      `${ROUTE}/orgs`,
      { body: CreateOrgBody },
      async (ctx: { body: { name: string }; request: { headers: Headers } }) => {
        const service = resolve<TenancyService>(ctx, TENANCY_SERVICE_KEY)
        const user = await service.currentUser(ctx.request.headers)
        if (!user) return unauthorized
        return { org: await service.createOrg(user, ctx.body.name) }
      },
    )

    .get(`${ROUTE}/orgs/:id`, async (ctx) => {
      const service = resolve<TenancyService>(ctx, TENANCY_SERVICE_KEY)
      const user = await service.currentUser(ctx.request.headers)
      if (!user) return unauthorized
      return (await service.getOrg(ctx.params.id, user)) ?? notFound
    })

    .patch(
      `${ROUTE}/orgs/:id`,
      { body: UpdateOrgBody },
      async (ctx: { params: { id: string }; body: { name: string }; request: { headers: Headers } }) => {
        const service = resolve<TenancyService>(ctx, TENANCY_SERVICE_KEY)
        const user = await service.currentUser(ctx.request.headers)
        if (!user) return unauthorized
        return (await service.updateOrg(ctx.params.id, user, ctx.body.name)) ?? forbidden
      },
    )

    .get(`${ROUTE}/orgs/:id/members`, async (ctx) => {
      const service = resolve<TenancyService>(ctx, TENANCY_SERVICE_KEY)
      const user = await service.currentUser(ctx.request.headers)
      if (!user) return unauthorized
      return (await service.listMembers(ctx.params.id, user)) ?? forbidden
    })

    .post(
      `${ROUTE}/orgs/:id/invitations`,
      { body: InviteBody },
      async (ctx: { params: { id: string }; body: { email: string; role?: OrgRole }; request: { headers: Headers } }) => {
        const service = resolve<TenancyService>(ctx, TENANCY_SERVICE_KEY)
        const user = await service.currentUser(ctx.request.headers)
        if (!user) return unauthorized
        const created = await service.createInvitation(ctx.params.id, user, ctx.body.email, ctx.body.role ?? 'member')
        return created ? { invitation: created } : forbidden
      },
    )
}

/** The module definition itself: providers + routes, ready for `defineApp`. */
export default defineModule({
  name: 'tenancy',
  providers: [tenancyServiceProvider],
  routes: () => createTenancyRoutes(),
})
