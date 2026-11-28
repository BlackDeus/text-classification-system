import { useEffect, useState } from 'react'

import { usersApi } from '../api/users'
import { useAuth } from '../context/useAuth'

import type {
  User,
  Role,
  PaginatedResponse,
} from '../types'

import Pagination from '../components/Pagination'
import { ROLES } from '../utils/constants'
import { getErrorMessage } from '../utils/formatters'

export default function UsersPage() {
  const { user: currentUser } = useAuth()

  const [result, setResult] =
    useState<PaginatedResponse<User> | null>(null)

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [refresh, setRefresh] = useState(0)

  const [loading, setLoading] = useState(true)
  const [pendingId, setPendingId] =
    useState<number | null>(null)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true

    usersApi
      .list(page, pageSize)
      .then((data) => {
        if (active) {
          setResult(data)
          setError('')
        }
      })
      .catch((error) => {
        if (active) {
          setError(getErrorMessage(error))
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [page, pageSize, refresh])

  function reload() {
    setLoading(true)
    setRefresh((value) => value + 1)
  }

  async function changeRole(
    target: User,
    role: Role,
  ) {
    if (
      target.id === currentUser?.id ||
      target.role === role
    ) {
      return
    }

    const confirmed = window.confirm(
      `Змінити роль користувача ${target.email} на «${ROLES[role]}»?`,
    )

    if (!confirmed) {
      return
    }

    setPendingId(target.id)
    setError('')
    setMessage('')

    try {
      await usersApi.updateRole(target.id, role)

      setMessage(
        'Роль користувача успішно змінено.',
      )

      reload()
    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setPendingId(null)
    }
  }

  async function changeStatus(target: User) {
    if (target.id === currentUser?.id) {
      return
    }

    const nextStatus = !target.is_active

    const confirmed = window.confirm(
      nextStatus
        ? `Відновити обліковий запис ${target.email}?`
        : `Заблокувати обліковий запис ${target.email}?`,
    )

    if (!confirmed) {
      return
    }

    setPendingId(target.id)
    setError('')
    setMessage('')

    try {
      await usersApi.updateStatus(
        target.id,
        nextStatus,
      )

      setMessage(
        nextStatus
          ? 'Обліковий запис відновлено.'
          : 'Обліковий запис заблоковано.',
      )

      reload()
    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setPendingId(null)
    }
  }

  const items = result?.items ?? []

  const activeCount = items.filter(
    (user) => user.is_active,
  ).length

  const blockedCount = items.filter(
    (user) => !user.is_active,
  ).length

  const busy = loading || pendingId !== null

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Управління користувачами
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Адміністрування облікових записів
            та прав доступу
          </p>
        </div>

        <button
          onClick={reload}
          disabled={busy}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
        >
          ↻ Оновити
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Усього користувачів
          </p>

          <p className="mt-2 text-3xl font-bold text-blue-600">
            {result?.total ?? '—'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Активні на поточній сторінці
          </p>

          <p className="mt-2 text-3xl font-bold text-green-700">
            {result ? activeCount : '—'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Заблоковані на поточній сторінці
          </p>

          <p className="mt-2 text-3xl font-bold text-red-600">
            {result ? blockedCount : '—'}
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {message && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          {message}
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <h2 className="text-lg font-semibold">
            Зареєстровані користувачі
          </h2>
        </div>

        {loading && (
          <div
            role="status"
            className="border-b border-blue-100 bg-blue-50 p-3 text-center text-sm text-blue-700"
          >
            Завантаження користувачів...
          </div>
        )}

        {!loading && items.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            Користувачів не знайдено.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">ID</th>
                  <th className="px-5 py-4">Користувач</th>
                  <th className="px-5 py-4">Роль</th>
                  <th className="px-5 py-4">Стан</th>
                  <th className="px-5 py-4">Дії</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {items.map((user) => {
                  const isSelf =
                    user.id === currentUser?.id

                  return (
                    <tr
                      key={user.id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 text-slate-500">
                        #{user.id}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                            {user.full_name
                              .slice(0, 2)
                              .toUpperCase()}
                          </div>

                          <div>
                            <p className="font-medium text-slate-900">
                              {user.full_name}

                              {isSelf && (
                                <span className="ml-2 text-xs text-blue-600">
                                  Ви
                                </span>
                              )}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <select
                          aria-label={`Роль користувача ${user.email}`}
                          value={user.role}
                          disabled={isSelf || busy}
                          onChange={(event) =>
                            void changeRole(
                              user,
                              event.target.value as Role,
                            )
                          }
                          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100 disabled:opacity-60"
                        >
                          {Object.entries(ROLES).map(
                            ([code, name]) => (
                              <option
                                key={code}
                                value={code}
                              >
                                {name}
                              </option>
                            ),
                          )}
                        </select>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${
                            user.is_active
                              ? 'bg-green-50 text-green-700'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              user.is_active
                                ? 'bg-green-600'
                                : 'bg-red-600'
                            }`}
                          />

                          {user.is_active
                            ? 'Активний'
                            : 'Заблокований'}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {isSelf ? (
                          <span className="text-xs text-slate-400">
                            Поточний обліковий запис
                          </span>
                        ) : (
                          <button
                            disabled={busy}
                            onClick={() =>
                              void changeStatus(user)
                            }
                            className={`rounded-lg border px-3 py-2 text-xs font-medium disabled:opacity-50 ${
                              user.is_active
                                ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                                : 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100'
                            }`}
                          >
                            {pendingId === user.id
                              ? 'Обробка...'
                              : user.is_active
                                ? 'Заблокувати'
                                : 'Відновити'}
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {result && result.total > 0 && (
          <Pagination
            page={page}
            pageSize={pageSize}
            total={result.total}
            onPageChange={(value) => {
              if (value !== page) {
                setLoading(true)
                setPage(value)
              }
            }}
            onPageSizeChange={(value) => {
              if (value !== pageSize) {
                setLoading(true)
                setPageSize(value)
                setPage(1)
              }
            }}
          />
        )}
      </section>

      <div className="rounded-lg border border-blue-100 bg-blue-50 p-4 text-sm text-blue-700">
        Зміна ролі впливає на доступ користувача
        до функціональних можливостей системи.
        Заблоковані користувачі не можуть
        авторизуватися. Управління власним
        обліковим записом на цій сторінці
        обмежено.
      </div>
    </div>
  )
}