import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { ROLES } from '../utils/constants'

interface Props {
  onMenuClick: () => void
}

export default function Header({ onMenuClick }: Props) {
  const { user } = useAuth()

  const initials = user?.full_name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'U'

  return (
    <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          aria-label="Відкрити меню"
          className="rounded-lg border border-slate-200 px-3 py-2 lg:hidden"
        >
          ☰
        </button>

        <p className="hidden text-sm font-medium text-slate-500 sm:block">
          Система класифікації звернень
        </p>
      </div>

      <Link
        to="/profile"
        className="flex items-center gap-3 rounded-lg p-1 hover:bg-slate-50"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
          {initials}
        </div>

        <div className="min-w-0">
          <p className="max-w-40 truncate text-sm font-semibold">
            {user?.full_name}
          </p>

          <p className="text-xs text-slate-500">
            {user ? ROLES[user.role] : ''}
          </p>
        </div>
      </Link>
    </header>
  )
}