'use client'

import { Button } from '@stack/ui/components/button'
import { Input } from '@stack/ui/components/input'
import { FormField } from '@stack/ui/components/form-field'
import { toast } from 'sonner'
import { useState } from 'react'

export function CreateOrgForm() {
  const [pending, setPending] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    const form = new FormData(event.currentTarget)
    try {
      const res = await fetch('/api/tenancy/orgs', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: String(form.get('name') ?? '') }),
      })
      if (!res.ok) {
        toast.error('Could not create organization')
        return
      }
      toast.success('Organization created')
      window.location.reload()
    } catch {
      toast.error('Network error')
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="flex flex-wrap items-end gap-3" onSubmit={onSubmit}>
      <FormField label="New organization" className="min-w-56 flex-1">
        {(field) => <Input id={field.id} name="name" placeholder="Acme Inc." required />}
      </FormField>
      <Button type="submit" disabled={pending}>
        {pending ? 'Creating…' : 'Create'}
      </Button>
    </form>
  )
}
