import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

interface Props {
  open: boolean
  onClose: () => void
}

export default function Sidebar({ open, onClose }: Props) {
  const { user, logout } = useAuth()

  const links = [
    { to: '/', label: 'Інформаційна панель', icon: '▦' },
    { to: '/tickets', label: 'Звернення', icon: '☷' },
    { to: '/tickets/create', label: 'Нове звернення', icon: '+' },
    ...(user?.role === 'admin'
      ? [{ to: '/users', label: 'Користувачі', icon: '♙' }]
      : []),
    { to: '/profile', label: 'Мій профіль', icon: '○' },
  ]

  return (
    <>
      {open && (
        <button
          aria-label="Закрити меню"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col
          bg-slate-900 text-white transition-transform
          lg:translate-x-0
          ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center gap-3 border-b border-slate-700 p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-600 font-bold">
            TC
          </div>

          <div>
            <p className="font-semibold">
              Text Classification
            </p>
            <p className="text-xs text-slate-400">
              Система аналізу звернень
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto p-4">
          <p className="mb-4 px-3 text-xs font-medium uppercase tracking-wider text-slate-400">
            Робочий простір
          </p>

          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm
                transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800'
                }`
              }
            >
              <span aria-hidden="true" className="w-5 text-center text-lg">
                {link.icon}
              </span>

              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-700 p-4">
          <button
            onClick={logout}
            className="w-full rounded-lg px-3 py-3 text-left text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            ↪ Вийти із системи
          </button>
        </div>
      </aside>
    </>
  )
}