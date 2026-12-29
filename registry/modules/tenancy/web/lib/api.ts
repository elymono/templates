// Tenancy module client helpers — copied to apps/web/src/modules/tenancy/lib.
import { apiFetch } from '../../../lib/api'

export type OrgRole = 'owner' | 'admin' | 'member'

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

export async function getOrgs(cookieHeader: string | null): Promise<OrgSummary[]> {
  const result = await apiFetch<{ orgs: OrgSummary[] }>('/api/tenancy/orgs', {
    headers: cookieHeader ? { cookie: cookieHeader } : {},
  })
  return result.ok ? result.data.orgs : []
}

export async function getMembers(orgId: string, cookieHeader: string | null): Promise<OrgMember[]> {
  const result = await apiFetch<{ members: OrgMember[] }>(
    `/api/tenancy/orgs/${encodeURIComponent(orgId)}/members`,
    { headers: cookieHeader ? { cookie: cookieHeader } : {} },
  )
  return result.ok ? result.data.members : []
}
