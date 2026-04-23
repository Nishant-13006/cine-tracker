import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Navbar } from './Navbar'
import { ROUTES } from '../routes'

export function AppLayout() {
  const { logOut, user } = useAuth()
  const navigate = useNavigate()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [error, setError] = useState('')

  const handleLogout = async () => {
    setIsLoggingOut(true)
    setError('')

    try {
      await logOut()
      navigate(ROUTES.LOGIN, { replace: true })
    } catch {
      setError('Unable to log out right now. Please try again.')
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="hero-glow-left" />
      <div className="hero-glow-right" />

      <div className="container mx-auto max-w-7xl px-4 py-5 md:px-6 md:py-8">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/80 px-4 py-4 shadow-xl backdrop-blur md:px-5">
          <div>
            <p className="font-display text-3xl uppercase tracking-wide text-yellow-300">CineScope</p>
            <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Media Tracker</p>
          </div>

          <div className="flex items-center gap-3">
            <p className="hidden text-sm text-zinc-400 md:block">{user?.email ?? 'Signed in'}</p>
            <button
              type="button"
              className="rounded-full bg-yellow-400 px-4 py-2 text-sm font-semibold text-black transition hover:bg-yellow-300"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              {isLoggingOut ? 'Logging out...' : 'Logout'}
            </button>
          </div>
        </header>

        <Navbar />

        {error && (
          <p className="mt-3 rounded-xl border border-red-700 bg-red-950/60 p-3 text-sm text-red-200">{error}</p>
        )}

        <main className="mt-6 space-y-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
