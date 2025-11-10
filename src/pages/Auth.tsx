import { useState } from 'react'
import { useAuth } from '../lib/auth'

export function AuthPage() {
  const { user, loading, signInWithEmail, signOut } = useAuth()
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  if (loading) return <p>Loading...</p>

  if (user) {
    return (
      <section>
        <h1 className="text-2xl font-semibold">Account</h1>
        <p className="mt-2 text-slate-600">Signed in as {user.email}</p>
        <div className="mt-6 flex gap-2">
          <a href="/onboarding" className="rounded bg-indigo-600 px-3 py-2 text-white">Complete Profile</a>
          <button onClick={() => signOut()} className="rounded bg-slate-200 px-3 py-2">Sign out</button>
        </div>
      </section>
    )
  }

  return (
    <section className="max-w-md">
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <p className="mt-2 text-slate-600">Well email you a magic link to sign in.</p>
      <form
        className="mt-6 grid gap-3"
        onSubmit={async (e) => {
          e.preventDefault()
          setMessage(null)
          setError(null)
          const { error } = await signInWithEmail(email)
          if (error) setError(error)
          else setMessage('Check your email for the sign-in link.')
        }}
      >
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="rounded border px-3 py-2"
        />
        <button className="rounded bg-indigo-600 px-4 py-2 text-white">Send magic link</button>
        {message && <p className="text-sm text-emerald-600">{message}</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>
    </section>
  )
}
