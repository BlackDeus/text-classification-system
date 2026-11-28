import { useEffect, useState } from 'react'

import {
  Link,
  useParams,
} from 'react-router-dom'

import { ticketsApi } from '../api/tickets'
import { useAuth } from '../context/useAuth'

import type {
  Ticket,
  TicketHistory as HistoryItem,
} from '../types'

import PriorityBadge from '../components/PriorityBadge'
import StatusBadge from '../components/StatusBadge'
import ClassificationResult from '../components/ClassificationResult'
import TicketManagement from '../components/TicketManagement'
import TicketHistory from '../components/TicketHistory'

import { CATEGORIES } from '../utils/constants'

import {
  formatDate,
  formatConfidence,
  getLabel,
  getErrorMessage,
} from '../utils/formatters'

export default function TicketDetailsPage() {
  const { id } = useParams()
  const { user } = useAuth()

  const ticketId = Number(id)

  const canManage =
    user?.role === 'operator' ||
    user?.role === 'admin'

  const [ticket, setTicket] =
    useState<Ticket | null>(null)

  const [history, setHistory] =
    useState<HistoryItem[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [historyError, setHistoryError] = useState('')

  const [selectedResultId, setSelectedResultId] =
    useState<number | null>(null)

  useEffect(() => {
    let active = true

    async function load() {
      try {
        if (
          !Number.isInteger(ticketId) ||
          ticketId <= 0
        ) {
          throw new Error(
            'Некоректний ідентифікатор звернення.',
          )
        }

        const data = await ticketsApi.get(ticketId)

        if (active) {
          setTicket(data)
          setError('')
          setSelectedResultId(null)
        }

        try {
          const items =
            await ticketsApi.history(ticketId)

          if (active) {
            setHistory(items)
            setHistoryError('')
          }
        } catch (error) {
          if (active) {
            setHistory([])
            setHistoryError(
              getErrorMessage(error),
            )
          }
        }
      } catch (error) {
        if (active) {
          setTicket(null)
          setError(getErrorMessage(error))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void load()

    return () => {
      active = false
    }
  }, [ticketId])

  async function refreshTicket() {
    const data = await ticketsApi.get(ticketId)

    setTicket(data)
    setSelectedResultId(null)

    try {
      const items =
        await ticketsApi.history(ticketId)

      setHistory(items)
      setHistoryError('')
    } catch (error) {
      setHistoryError(getErrorMessage(error))
    }
  }

  if (loading) {
    return (
      <div
        role="status"
        className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500"
      >
        Завантаження звернення...
      </div>
    )
  }

  if (error || !ticket) {
    return (
      <div className="space-y-4">
        <Link
          to="/tickets"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          ← До списку звернень
        </Link>

        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700"
        >
          {error || 'Звернення не знайдено.'}
        </div>
      </div>
    )
  }

  const results = [
    ...(ticket.classification_results ?? []),
  ].sort(
    (a, b) =>
      new Date(b.created_at).getTime() -
      new Date(a.created_at).getTime(),
  )

  const selectedResult =
    results.find(
      (result) => result.id === selectedResultId,
    ) ??
    ticket.classification ??
    results[0] ??
    null

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <Link
          to="/tickets"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          ← До списку звернень
        </Link>

        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-slate-500">
              Звернення №{ticket.id}
            </p>

            <h1 className="mt-1 break-words text-2xl font-bold text-slate-900">
              {ticket.title}
            </h1>
          </div>

          <StatusBadge code={ticket.status} />
        </div>
      </div>

      {ticket.requires_review && (
        <div
          role="alert"
          className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
        >
          Звернення потребує ручної перевірки
          оператором.
        </div>
      )}

      <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold">
          Інформація про звернення
        </h2>

        <div className="rounded-lg bg-slate-50 p-4">
          <p className="mb-2 text-xs font-medium text-slate-500">
            Оригінальний текст
          </p>

          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">
            {ticket.text}
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs text-slate-500">
              Поточна категорія
            </p>

            <p className="mt-2 text-sm font-medium">
              {getLabel(
                CATEGORIES,
                ticket.category,
              )}
            </p>
          </div>

          <div>
            <p className="mb-2 text-xs text-slate-500">
              Поточний пріоритет
            </p>

            <PriorityBadge code={ticket.priority} />
          </div>

          <div>
            <p className="mb-2 text-xs text-slate-500">
              Поточний статус
            </p>

            <StatusBadge code={ticket.status} />
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Автор
            </p>

            <p className="mt-2 text-sm font-medium">
              Користувач №{ticket.user_id}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Дата створення
            </p>

            <p className="mt-2 text-sm font-medium">
              {formatDate(ticket.created_at)}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Останнє оновлення
            </p>

            <p className="mt-2 text-sm font-medium">
              {formatDate(ticket.updated_at)}
            </p>
          </div>
        </div>
      </section>

      {canManage && (
        <TicketManagement
          key={ticket.id}
          ticket={ticket}
          onUpdated={refreshTicket}
        />
      )}

      {results.length > 1 && (
        <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold">
            Історія класифікацій
          </h2>

          <label className="block">
            <span className="mb-2 block text-sm text-slate-500">
              Оберіть результат для перегляду
            </span>

            <select
              value={selectedResult?.id ?? ''}
              onChange={(event) =>
                setSelectedResultId(
                  Number(event.target.value),
                )
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
            >
              {results.map((result, index) => (
                <option
                  key={result.id}
                  value={result.id}
                >
                  {index === 0
                    ? 'Останній результат'
                    : `Результат №${result.id}`}
                  {' · '}
                  {formatDate(result.created_at)}
                  {' · '}
                  {formatConfidence(
                    result.confidence,
                  )}
                </option>
              ))}
            </select>
          </label>
        </section>
      )}

      {selectedResult ? (
        <ClassificationResult
          result={selectedResult}
        />
      ) : (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
          Результат автоматичної класифікації
          недоступний.
        </div>
      )}

      {historyError ? (
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">
            Історія змін
          </h2>

          <p className="mt-3 text-sm text-slate-500">
            Не вдалося завантажити історію:
            {' '}
            {historyError}
          </p>
        </section>
      ) : (
        <TicketHistory items={history} />
      )}
    </div>
  )
}