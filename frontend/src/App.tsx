import { lazy, Suspense } from 'react'

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'

import ProtectedRoute from './components/ProtectedRoute'

import AuthLayout from './layouts/AuthLayout'
import MainLayout from './layouts/MainLayout'

const LoginPage = lazy(
  () => import('./pages/LoginPage'),
)

const RegisterPage = lazy(
  () => import('./pages/RegisterPage'),
)

const DashboardPage = lazy(
  () => import('./pages/DashboardPage'),
)

const TicketsPage = lazy(
  () => import('./pages/TicketsPage'),
)

const CreateTicketPage = lazy(
  () => import('./pages/CreateTicketPage'),
)

const TicketDetailsPage = lazy(
  () => import('./pages/TicketDetailsPage'),
)

const ProfilePage = lazy(
  () => import('./pages/ProfilePage'),
)

const UsersPage = lazy(
  () => import('./pages/UsersPage'),
)

function PageLoader() {
  return (
    <div
      role="status"
      className="flex min-h-[300px] items-center justify-center"
    >
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

        <p className="text-sm text-slate-500">
          Завантаження сторінки...
        </p>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route element={<AuthLayout />}>
              <Route
                path="/login"
                element={<LoginPage />}
              />

              <Route
                path="/register"
                element={<RegisterPage />}
              />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route element={<MainLayout />}>
                <Route
                  path="/"
                  element={<DashboardPage />}
                />

                <Route
                  path="/tickets"
                  element={<TicketsPage />}
                />

                <Route
                  path="/tickets/create"
                  element={<CreateTicketPage />}
                />

                <Route
                  path="/tickets/:id"
                  element={<TicketDetailsPage />}
                />

                <Route
                  path="/profile"
                  element={<ProfilePage />}
                />

                <Route
                  element={
                    <ProtectedRoute roles={['admin']} />
                  }
                >
                  <Route
                    path="/users"
                    element={<UsersPage />}
                  />
                </Route>
              </Route>
            </Route>

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  )
}