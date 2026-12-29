import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@stack/ui/components/card'
import { PageHeader } from '@stack/ui/components/page-header'
import { headers } from 'next/headers'
import { modules } from '../../../src/modules.gen'
import { getSession } from '../../../src/lib/api'

export default async function DashboardPage() {
  const cookie = (await headers()).get('cookie')
  const user = await getSession(cookie)

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={user ? `Welcome back, ${user.name || user.email}.` : 'Welcome.'}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
            <CardDescription>The signed-in session.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{user?.email ?? '—'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Modules</CardTitle>
            <CardDescription>Feature packages installed in this project.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {modules.length > 0 ? modules.join(', ') : 'None yet — run `elymono add <name>`.'}
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
