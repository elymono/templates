import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@stack/ui/components/card'
import { PageHeader } from '@stack/ui/components/page-header'
import { headers } from 'next/headers'
import { getSession } from '../../../src/lib/api'

export default async function SettingsPage() {
  const cookie = (await headers()).get('cookie')
  const user = await getSession(cookie)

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
            <CardTitle>Workspaces</CardTitle>
            <CardDescription>Organizations are provided by the tenancy module.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Install it with <code className="rounded bg-muted px-1.5 py-0.5 text-xs">elymono add tenancy</code> to
            manage organizations, members and invitations from here.
          </CardContent>
        </Card>
      </div>
    </>
  )
}
