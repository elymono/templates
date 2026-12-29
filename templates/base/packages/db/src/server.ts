// Server-side database helpers — only import from the web app's server code.

import { and, count, eq } from 'drizzle-orm'
import type { Db } from './index.js'
import { memberships, organizations, users } from './schema/index.js'

export function generateId(): string {
  return crypto.randomUUID()
}

export function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return base === '' ? 'org' : base
}

export interface OrgSummary {
  id: string
  name: string
  slug: string
  personal: boolean
  role: 'owner' | 'admin' | 'member'
  memberCount: number
}

export async function getMembershipsForUser(
  db: Db,
  userId: string
): Promise<OrgSummary[]> {
  const rows = await db
    .select({
      id: organizations.id,
      name: organizations.name,
      slug: organizations.slug,
      personal: organizations.personal,
      role: memberships.role,
      createdAt: memberships.createdAt,
    })
    .from(memberships)
    .innerJoin(organizations, eq(memberships.orgId, organizations.id))
    .where(eq(memberships.userId, userId))

  const result: OrgSummary[] = []
  for (const row of rows) {
    const [members] = await db
      .select({ value: count() })
      .from(memberships)
      .where(eq(memberships.orgId, row.id))
    result.push({
      id: row.id,
      name: row.name,
      slug: row.slug,
      personal: row.personal,
      role: row.role,
      memberCount: members?.value ?? 0,
    })
  }
  return result
}

export interface OrgMember {
  userId: string
  name: string
  email: string
  role: 'owner' | 'admin' | 'member'
}

export async function listMembers(db: Db, orgId: string): Promise<OrgMember[]> {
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
  return rows
}

export async function isMember(db: Db, orgId: string, userId: string): Promise<boolean> {
  const [row] = await db
    .select({ value: count() })
    .from(memberships)
    .where(and(eq(memberships.orgId, orgId), eq(memberships.userId, userId)))
  return (row?.value ?? 0) > 0
}

/**
 * Creates a personal organization for a new user. Idempotent: if the user
 * already has a personal org, the existing one is returned.
 */
export async function ensurePersonalOrg(db: Db, userId: string, name: string): Promise<OrgSummary> {
  const existing = await db
    .select({
      id: organizations.id,
      name: organizations.name,
      slug: organizations.slug,
      personal: organizations.personal,
    })
    .from(memberships)
    .innerJoin(organizations, eq(memberships.orgId, organizations.id))
    .where(and(eq(memberships.userId, userId), eq(organizations.personal, true)))
    .limit(1)

  const found = existing[0]
  if (found) {
    return { ...found, role: 'owner', memberCount: 1 }
  }

  const orgId = generateId()
  const orgName = name.trim() === '' ? 'Personal' : `${name.trim()}'s workspace`
  const slug = `${slugify(name)}-${orgId.slice(0, 8)}`
  const now = new Date()

  await db.insert(organizations).values({
    id: orgId,
    name: orgName,
    slug,
    personal: true,
    createdAt: now,
    updatedAt: now,
  })
  await db.insert(memberships).values({
    id: generateId(),
    orgId,
    userId,
    role: 'owner',
    createdAt: now,
  })

  return { id: orgId, name: orgName, slug, personal: true, role: 'owner', memberCount: 1 }
}
