import { redirect } from 'next/navigation'

// The root page is a redirect: the dashboard lives in the `(app)` route group
// behind the layout guard, and the sign-in flow lives in `(auth)`.
export default function HomePage() {
  redirect('/dashboard')
}
