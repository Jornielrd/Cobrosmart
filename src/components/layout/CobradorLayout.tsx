import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { Home, DollarSign, Wallet, LogOut } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/cobrador', icon: Home, label: 'Inicio', end: true },
  { to: '/cobrador/cobrar', icon: DollarSign, label: 'Cobrar' },
  { to: '/cobrador/caja', icon: Wallet, label: 'Mi Caja' },
]

export function CobradorLayout() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="flex h-screen flex-col bg-gray-50">
      <header className="flex h-14 items-center justify-between border-b border-gray-200 bg-white px-4">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-600 text-white font-bold text-xs">
            CS
          </div>
          <span className="font-semibold text-gray-900 text-sm">CobroSmart</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">{profile?.full_name}</span>
          <button
            onClick={handleSignOut}
            className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4">
        <Outlet />
      </main>

      <nav className="flex items-center justify-around border-t border-gray-200 bg-white pb-safe">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-1 px-4 py-2 text-xs font-medium transition-colors',
                isActive ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'
              )
            }
          >
            <item.icon className="h-5 w-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
