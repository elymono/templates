import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@stack/ui/components/card'
import { PageHeader } from '@stack/ui/components/page-header'
import { headers } from 'next/headers'
import { getOrgs, getSession } from '../../../src/lib/api'

export default async function SettingsPage() {
  const cookie = (await headers()).get('cookie')
  const [user, orgs] = await Promise.all([getSession(cookie), getOrgs(cookie)])
  const personal = orgs.find((o) => o.personal)

  return (
    <>
      <PageHeader title="Settings" description="Manage your account and your organization." />
      <div className="grid gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
            <CardDescription>Your profile information.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Name</span>
              <span>{user?.name ?? '—'}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Email</span>
              <span>{user?.email ?? '—'}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Personal organization</CardTitle>
            <CardDescription>The workspace every user gets on first sign-in.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm">
            {personal ? personal.name : 'Not created yet — visit Organizations to get one.'}
          </CardContent>
        </Card>
      </div>
    </>
  )
}
