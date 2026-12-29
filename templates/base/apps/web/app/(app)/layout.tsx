import Link from 'next/link'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import type { ReactNode } from 'react'
import { NavLink } from '../../src/components/nav-link'
import { SignOutButton } from '../../src/components/sign-out-button'
import { getSession } from '../../src/lib/api'

export default async function AppLayout({ children }: { children: ReactNode }) {
  const cookie = (await headers()).get('cookie')
  const user = await getSession(cookie)

  if (!user) {
    redirect('/login?next=/dashboard')
  }

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r bg-sidebar md:flex md:flex-col md:gap-4 md:p-4">
        <Link href="/dashboard" className="flex h-9 items-center px-2.5 text-base font-semibold tracking-tight">
          __PROJECT_NAME__
        </Link>
        <nav className="flex flex-1 flex-col gap-1">
          <NavLink href="/dashboard">Dashboard</NavLink>
          <NavLink href="/settings">Settings</NavLink>
          {/* Module nav links are appended by `elymono gen` (see modules.gen.ts). */}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur md:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2 text-sm font-medium">
            {user.name ?? user.email}
          </div>
          <SignOutButton />
        </header>
        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  )
}
