import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@stack/ui/components/card'
import { PageHeader } from '@stack/ui/components/page-header'
import { headers } from 'next/headers'
import { getOrgs, getSession } from '../../../src/lib/api'

export default async function DashboardPage() {
  const cookie = (await headers()).get('cookie')
  const [user, orgs] = await Promise.all([getSession(cookie), getOrgs(cookie)])

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={user ? `Welcome back, ${user.name || user.email}.` : 'Welcome.'}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Organizations</CardTitle>
            <CardDescription>Workspaces you belong to.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{orgs.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Personal workspace</CardTitle>
            <CardDescription>Your default organization.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {orgs.find((o) => o.personal)?.name ?? 'Created on first sign-in.'}
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
