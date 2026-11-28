import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function AuthLayout() {
  const { user, loading } = useAuth()

  if (loading) {
    return null
  }

  if (user) {
    return <Navigate to="/" replace />
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold text-white">
            TC
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Text Classification
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Система автоматичного аналізу та класифікації
            текстових звернень
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <Outlet />
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          © 2026 Text Classification System
        </p>
      </div>
    </main>
  )
}