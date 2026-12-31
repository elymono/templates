'use client'

import { Button } from '@stack/ui/components/button'
import { Input } from '@stack/ui/components/input'
import { FormField } from '@stack/ui/components/form-field'
import { toast } from 'sonner'
import { useState } from 'react'

export function SignInForm({ next }: { next: string }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(event: import("react").FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)
    const form = new FormData(event.currentTarget)
    try {
      const res = await fetch('/api/auth/sign-in/email', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json', origin: window.location.origin },
        body: JSON.stringify({
          email: String(form.get('email') ?? ''),
          password: String(form.get('password') ?? ''),
        }),
      })
      if (!res.ok) {
        const json = (await res.json().catch(() => null)) as { message?: string } | null
        setError(json?.message ?? 'Sign in failed')
        return
      }
      toast.success('Signed in')
      window.location.href = next
    } catch {
      setError('Network error')
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="grid gap-4" onSubmit={onSubmit}>
      <FormField label="Email" required>
        {(field) => (
          <Input id={field.id} name="email" type="email" autoComplete="username" required />
        )}
      </FormField>
      <FormField label="Password" required>
        {(field) => (
          <Input
            id={field.id}
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        )}
      </FormField>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  )
}

export function SignUpForm() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(event: import("react").FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)
    const form = new FormData(event.currentTarget)
    try {
      const res = await fetch('/api/auth/sign-up/email', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json', origin: window.location.origin },
        body: JSON.stringify({
          name: String(form.get('name') ?? ''),
          email: String(form.get('email') ?? ''),
          password: String(form.get('password') ?? ''),
        }),
      })
      if (!res.ok) {
        const json = (await res.json().catch(() => null)) as { message?: string } | null
        setError(json?.message ?? 'Sign up failed')
        return
      }
      toast.success('Account created')
      window.location.href = '/dashboard'
    } catch {
      setError('Network error')
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="grid gap-4" onSubmit={onSubmit}>
      <FormField label="Name" required>
        {(field) => (
          <Input id={field.id} name="name" autoComplete="name" required />
        )}
      </FormField>
      <FormField label="Email" required>
        {(field) => (
          <Input id={field.id} name="email" type="email" autoComplete="username" required />
        )}
      </FormField>
      <FormField label="Password" required>
        {(field) => (
          <Input
            id={field.id}
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
        )}
      </FormField>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? 'Creating account…' : 'Create account'}
      </Button>
    </form>
  )
}
