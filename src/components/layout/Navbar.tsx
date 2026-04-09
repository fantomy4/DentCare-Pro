import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../lib/authContext'
import { isAdminEmail } from '../../lib/adminConfig'

export function Navbar() {
  const location = useLocation()
  const { user, logout } = useAuth()
  const adminUser = isAdminEmail(user?.email)

  const links = [
    { to: '/', label: 'Home' },
    { to: '/profile', label: 'My Visits' },
    ...(adminUser ? [{ to: '/admin', label: 'Admin' }] : []),
  ]

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <Link to="/" className="font-display text-xl text-[#0d2b4e] font-semibold">
          🦷 Dent<span className="text-[#1abc9c]">Care</span> Pro
        </Link>

        <div className="hidden sm:flex items-center gap-1">
          {links.map(({ to, label }) => (
            <Link key={to} to={to}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${location.pathname === to ? 'bg-[#d5f5ef] text-[#0d2b4e]' : 'text-slate-600 hover:bg-slate-100'}`}>
              {label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden sm:block text-xs text-slate-400 max-w-[120px] truncate">
                {user.displayName ?? user.email}
              </span>
              <button onClick={logout}
                className="text-sm text-slate-500 border border-slate-200 px-3 py-1.5 rounded-full hover:bg-slate-50 transition-all">
                Sign Out
              </button>
            </>
          ) : (
            <Link to="/auth"
              className="text-sm text-slate-600 border border-slate-200 px-4 py-1.5 rounded-full hover:bg-slate-50 transition-all">
              Sign In
            </Link>
          )}
          <Link to="/book"
            className="bg-[#1abc9c] text-white text-sm font-medium px-5 py-2 rounded-full hover:bg-[#17a589] transition-all">
            Book Now
          </Link>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex z-50">
        {links.map(({ to, label }) => (
          <Link key={to} to={to}
            className={`flex-1 py-3 text-xs font-medium text-center ${location.pathname === to ? 'text-[#1abc9c]' : 'text-slate-500'}`}>
            {label}
          </Link>
        ))}
      </div>
    </nav>
  )
}
