import Link from 'next/link'
import { redirect } from 'next/navigation'
import { SignInForm } from '../../../src/components/auth-form'
import { getSession } from '../../../src/lib/api'
import { headers } from 'next/headers'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const query = await searchParams
  const next = typeof query.next === 'string' && query.next.startsWith('/') ? query.next : '/dashboard'
  const cookie = (await headers()).get('cookie')
  if (await getSession(cookie)) redirect(next)

  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">Sign in</h1>
        <p className="text-sm text-muted-foreground">Welcome back. Enter your details to continue.</p>
      </div>
      <SignInForm next={next} />
      <p className="text-sm text-muted-foreground">
        No account?{' '}
        <Link href="/register" className="text-primary underline-offset-4 hover:underline">
          Create one
        </Link>
      </p>
    </div>
  )
}
