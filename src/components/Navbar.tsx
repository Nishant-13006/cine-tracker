import { NavLink } from 'react-router-dom'
import { ROUTES } from '../routes'

const NAV_ITEMS = [
  { to: ROUTES.DASHBOARD, label: 'Dashboard' },
  { to: ROUTES.LIBRARY, label: 'Library/Add' },
  { to: ROUTES.WISHLIST, label: 'Wishlist' },
  { to: ROUTES.WATCHED, label: 'Watched' },
  { to: ROUTES.YOUTUBE, label: 'YouTube' },
  { to: ROUTES.HISTORY, label: 'History' },
]

export function Navbar() {
  return (
    <nav className="mt-5 overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/70 p-2 backdrop-blur">
      <ul className="flex min-w-max items-center gap-2">
        {NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              className={({ isActive }) =>
                [
                  'inline-flex rounded-full border px-4 py-2 text-sm font-semibold transition-all',
                  isActive
                    ? 'border-yellow-400 bg-yellow-400 text-black shadow-[0_0_30px_rgba(250,204,21,0.25)]'
                    : 'border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-zinc-500 hover:text-white',
                ].join(' ')
              }
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}