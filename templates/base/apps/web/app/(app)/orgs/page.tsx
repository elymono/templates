import { Card, CardDescription, CardHeader, CardTitle } from '@stack/ui/components/card'
import { EmptyState } from '@stack/ui/components/empty-state'
import { PageHeader } from '@stack/ui/components/page-header'
import { Badge } from '@stack/ui/components/badge'
import { Building2 } from 'lucide-react'
import { headers } from 'next/headers'
import { CreateOrgForm } from '../../../src/components/create-org-form'
import { getOrgs } from '../../../src/lib/api'

export default async function OrgsPage() {
  const cookie = (await headers()).get('cookie')
  const orgs = await getOrgs(cookie)

  return (
    <>
      <PageHeader title="Organizations" description="Workspaces you belong to." />
      <div className="grid gap-6">
        <CreateOrgForm />
        {orgs.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No organizations yet"
            description="Create one above, or sign in again to get a personal workspace."
          />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {orgs.map((org) => (
              <li key={org.id}>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {org.name}
                      {org.personal ? <Badge variant="secondary">Personal</Badge> : null}
                    </CardTitle>
                    <CardDescription>
                      {org.role} · {org.memberCount} member{org.memberCount === 1 ? '' : 's'}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
