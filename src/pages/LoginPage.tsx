import { useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { mapFirebaseAuthError, useAuth } from '../context/AuthContext'
import { ROUTES } from '../routes'

type AuthMode = 'login' | 'signup'

export function LoginPage() {
  const { user, loading, signInWithEmail, signUpWithEmail } = useAuth()
  const [mode, setMode] = useState<AuthMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  const modeLabel = useMemo(() => (mode === 'login' ? 'Sign In' : 'Create Account'), [mode])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.')
      return
    }

    setPending(true)
    setError('')

    try {
      if (mode === 'login') {
        await signInWithEmail(email.trim(), password)
      } else {
        await signUpWithEmail(email.trim(), password)
      }
    } catch (nextError) {
      setError(mapFirebaseAuthError(nextError))
    } finally {
      setPending(false)
    }
  }

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-zinc-950 text-zinc-300">
        <p className="rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-3">Loading authentication...</p>
      </div>
    )
  }

  if (user) {
    return <Navigate to={ROUTES.DASHBOARD} replace />
  }

  return (
    <section className="relative grid min-h-screen place-items-center overflow-hidden bg-zinc-950 px-4 py-10">
      <div className="hero-glow-left" />
      <div className="hero-glow-right" />

      <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900/90 p-6 shadow-2xl backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-yellow-300">CineScope</p>
        <h1 className="mt-2 text-3xl font-bold text-white">IMDb + MyFlixer Tracker</h1>
        <p className="mt-1 text-sm text-zinc-400">Login to sync wishlist, watched list, YouTube playlist, and history.</p>

        <div className="mt-5 grid grid-cols-2 rounded-full border border-zinc-700 bg-zinc-950 p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={[
              'rounded-full px-3 py-2 text-sm font-semibold transition',
              mode === 'login' ? 'bg-yellow-400 text-black' : 'text-zinc-300 hover:text-white',
            ].join(' ')}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={[
              'rounded-full px-3 py-2 text-sm font-semibold transition',
              mode === 'signup' ? 'bg-yellow-400 text-black' : 'text-zinc-300 hover:text-white',
            ].join(' ')}
          >
            Signup
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <label className="block space-y-1">
            <span className="text-sm text-zinc-300">Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100 outline-none transition focus:border-yellow-300"
              placeholder="you@example.com"
              autoComplete="email"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm text-zinc-300">Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100 outline-none transition focus:border-yellow-300"
              placeholder="At least 6 characters"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </label>

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-full bg-yellow-400 px-4 py-2 font-semibold text-black transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {pending ? 'Please wait...' : modeLabel}
          </button>
        </form>

        {error && <p className="mt-3 rounded-lg border border-red-700 bg-red-950/60 p-2 text-sm text-red-200">{error}</p>}
      </div>
    </section>
  )
}
