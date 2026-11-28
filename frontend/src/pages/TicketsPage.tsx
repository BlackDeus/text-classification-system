import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { ticketsApi } from '../api/tickets'
import { useAuth } from '../context/useAuth'

import type {
  Ticket,
  PaginatedResponse,
  TicketQuery,
} from '../types'

import {
  initialFilters,
} from '../types/filters'

import type {
  FilterValues,
} from '../types/filters'

import TicketFilters from '../components/TicketFilters'
import Pagination from '../components/Pagination'
import PriorityBadge from '../components/PriorityBadge'
import StatusBadge from '../components/StatusBadge'

import { CATEGORIES } from '../utils/constants'

import {
  formatDate,
  getLabel,
  getErrorMessage,
} from '../utils/formatters'

export default function TicketsPage() {
  const { user } = useAuth()

  const [filters, setFilters] =
    useState<FilterValues>(initialFilters)

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)

  const [result, setResult] =
    useState<PaginatedResponse<Ticket> | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    const timer = window.setTimeout(async () => {
      setLoading(true)
      setError('')

      try {
        const query: TicketQuery = {
          search: filters.search.trim() || undefined,
          category: filters.category || undefined,
          priority: filters.priority || undefined,
          status: filters.status || undefined,

          date_from: filters.dateFrom
            ? new Date(
                `${filters.dateFrom}T00:00:00`,
              ).toISOString()
            : undefined,

          date_to: filters.dateTo
            ? new Date(
                `${filters.dateTo}T23:59:59.999`,
              ).toISOString()
            : undefined,

          requires_review: filters.requiresReview
            ? true
            : undefined,

          page,
          page_size: pageSize,
          sort_by: 'created_at',
          sort_order: filters.sortOrder,
        }

        const data = await ticketsApi.list(
          query,
          controller.signal,
        )

        if (!controller.signal.aborted) {
          setResult(data)
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(error))
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }, 300)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [filters, page, pageSize, refresh])

  function changeFilters(values: FilterValues) {
    setFilters(values)
    setPage(1)
    setLoading(true)
  }

  function resetFilters() {
    setFilters({ ...initialFilters })
    setPage(1)
    setLoading(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Звернення
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {user?.role === 'user'
              ? 'Перегляд ваших текстових звернень'
              : 'Перегляд та опрацювання всіх звернень системи'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setLoading(true)
              setRefresh((value) => value + 1)
            }}
            disabled={loading}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium hover:bg-slate-100 disabled:opacity-50"
          >
            ↻ Оновити
          </button>

          <Link
            to="/tickets/create"
            className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            + Нове звернення
          </Link>
        </div>
      </div>

      <TicketFilters
        filters={filters}
        onChange={changeFilters}
        onReset={resetFilters}
      />

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <section
        aria-busy={loading}
        className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="flex items-center justify-between border-b border-slate-200 p-4">
          <h2 className="font-semibold">
            Список звернень
          </h2>

          <span className="text-sm text-slate-500">
            Знайдено: {result?.total ?? 0}
          </span>
        </div>

        {loading && (
          <div
            role="status"
            className="border-b border-blue-100 bg-blue-50 px-4 py-2 text-sm text-blue-700"
          >
            Завантаження звернень...
          </div>
        )}

        {!loading && !error && result?.items.length === 0 && (
          <div className="p-12 text-center">
            <p className="text-lg font-medium text-slate-700">
              Звернень не знайдено
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Змініть параметри пошуку або створіть нове звернення.
            </p>

            <button
              onClick={resetFilters}
              className="mt-4 text-sm font-medium text-blue-600"
            >
              Скинути фільтри
            </button>
          </div>
        )}

        {result && result.items.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <tr>
                    <th scope="col" className="px-4 py-3">
                      ID
                    </th>

                    <th scope="col" className="px-4 py-3">
                      Звернення
                    </th>

                    <th scope="col" className="px-4 py-3">
                      Категорія
                    </th>

                    <th scope="col" className="px-4 py-3">
                      Пріоритет
                    </th>

                    <th scope="col" className="px-4 py-3">
                      Статус
                    </th>

                    <th scope="col" className="px-4 py-3">
                      Перевірка
                    </th>

                    <th scope="col" className="px-4 py-3">
                      Дата створення
                    </th>

                    <th scope="col" className="px-4 py-3">
                      Дії
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {result.items.map((ticket) => (
                    <tr
                      key={ticket.id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-4 py-4 text-slate-500">
                        #{ticket.id}
                      </td>

                      <td className="max-w-72 px-4 py-4">
                        <Link
                          to={`/tickets/${ticket.id}`}
                          className="font-medium text-blue-600 hover:underline"
                        >
                          {ticket.title}
                        </Link>

                        <p
                          title={ticket.text}
                          className="mt-1 line-clamp-2 text-xs text-slate-500"
                        >
                          {ticket.text}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        {getLabel(
                          CATEGORIES,
                          ticket.category,
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <PriorityBadge
                          code={ticket.priority}
                        />
                      </td>

                      <td className="px-4 py-4">
                        <StatusBadge
                          code={ticket.status}
                        />
                      </td>

                      <td className="px-4 py-4">
                        {ticket.requires_review ? (
                          <span className="whitespace-nowrap rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700">
                            Потрібна
                          </span>
                        ) : (
                          <span className="whitespace-nowrap text-xs text-slate-400">
                            Не потрібна
                          </span>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                        {formatDate(ticket.created_at)}
                      </td>

                      <td className="px-4 py-4">
                        <Link
                          to={`/tickets/${ticket.id}`}
                          className="text-sm font-medium text-blue-600 hover:underline"
                        >
                          Детальніше →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={result.page}
              pageSize={result.page_size}
              total={result.total}
              onPageChange={(value) => {
                setPage(value)
                setLoading(true)
              }}
              onPageSizeChange={(value) => {
                setPageSize(value)
                setPage(1)
                setLoading(true)
              }}
            />
          </>
        )}
      </section>
    </div>
  )
}