import Link from 'next/link'
import { SignUpForm } from '../../../src/components/auth-form'

export default function RegisterPage() {
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">Create an account</h1>
        <p className="text-sm text-muted-foreground">Pick a password of at least 8 characters.</p>
      </div>
      <SignUpForm />
      <p className="text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="text-primary underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
