'use client'

import { cn } from 'cn'
import * as React from 'react'
import { Label } from './label'

type RenderProps = { id: string }

function FormField({
  label,
  error,
  hint,
  required,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<'div'>, 'children'> & {
  label: React.ReactNode
  error?: React.ReactNode
  hint?: React.ReactNode
  required?: boolean
  children: (field: RenderProps) => React.ReactNode
}) {
  const id = React.useId()
  return (
    <div data-slot="form-field" className={cn('grid gap-1.5', className)} {...props}>
      <Label htmlFor={id}>
        {label}
        {required ? <span className="text-destructive">*</span> : null}
      </Label>
      {children({ id })}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export { FormField }
