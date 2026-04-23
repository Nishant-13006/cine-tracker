import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/AppLayout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { useAuth } from './context/AuthContext'
import { DashboardPage } from './pages/DashboardPage'
import { HistoryPage } from './pages/HistoryPage'
import { LoginPage } from './pages/LoginPage'
import { MoviesPage } from './pages/MoviesPage'
import { SeriesPage } from './pages/SeriesPage'
import { WatchedPage } from './pages/WatchedPage'
import { WishlistPage } from './pages/WishlistPage'
import { YouTubePage } from './pages/YouTubePage'
import { ROUTES } from './routes'

function RootRedirect() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-zinc-950 text-zinc-300">
        <p className="rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-3">Loading your session...</p>
      </div>
    )
  }

  return <Navigate to={user ? ROUTES.DASHBOARD : ROUTES.LOGIN} replace />
}

export default function App() {
  return (
    <Routes>
      <Route path={ROUTES.LOGIN} element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
          <Route path={ROUTES.LIBRARY} element={<MoviesPage />} />
          <Route path={ROUTES.SERIES} element={<SeriesPage />} />
          <Route path={ROUTES.WISHLIST} element={<WishlistPage />} />
          <Route path={ROUTES.WATCHED} element={<WatchedPage />} />
          <Route path={ROUTES.YOUTUBE} element={<YouTubePage />} />
          <Route path={ROUTES.HISTORY} element={<HistoryPage />} />

          <Route path={ROUTES.MOVIES_LEGACY} element={<Navigate to={ROUTES.LIBRARY} replace />} />
          <Route path={ROUTES.ADD} element={<Navigate to={ROUTES.LIBRARY} replace />} />
        </Route>
      </Route>

      <Route path="*" element={<RootRedirect />} />
    </Routes>
  )
}
