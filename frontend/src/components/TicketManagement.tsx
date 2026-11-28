import { useState } from 'react'

import type { Ticket } from '../types'

import { ticketsApi } from '../api/tickets'

import {
  CATEGORIES,
  PRIORITIES,
  STATUSES,
} from '../utils/constants'

import { getErrorMessage } from '../utils/formatters'

interface Props {
  ticket: Ticket
  onUpdated: () => Promise<void>
}

export default function TicketManagement({
  ticket,
  onUpdated,
}: Props) {
  const [category, setCategory] =
    useState(ticket.category ?? '')

  const [priority, setPriority] =
    useState(ticket.priority ?? '')

  const [status, setStatus] =
    useState(ticket.status)

  const [applyPrediction, setApplyPrediction] =
    useState(false)

  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const hasChanges =
    category !== (ticket.category ?? '') ||
    priority !== (ticket.priority ?? '') ||
    status !== ticket.status

  async function execute(
    action: () => Promise<void>,
    successMessage: string,
  ) {
    setPending(true)
    setError('')
    setMessage('')

    try {
      await action()
      await onUpdated()
      setMessage(successMessage)
    } catch (error) {
      setError(getErrorMessage(error))

      try {
        await onUpdated()
      } catch {
        // Зберігаємо початкове повідомлення про помилку.
      }
    } finally {
      setPending(false)
    }
  }

  async function saveChanges() {
    await execute(async () => {
      if (
        category &&
        category !== ticket.category
      ) {
        await ticketsApi.updateCategory(
          ticket.id,
          category,
        )
      }

      if (
        priority &&
        priority !== ticket.priority
      ) {
        await ticketsApi.updatePriority(
          ticket.id,
          priority,
        )
      }

      if (status !== ticket.status) {
        await ticketsApi.updateStatus(
          ticket.id,
          status,
        )
      }
    }, 'Зміни успішно збережено.')
  }

  async function confirmReview() {
    await execute(async () => {
      await ticketsApi.confirmReview(ticket.id)
    }, 'Ручну перевірку підтверджено.')
  }

  async function reclassify() {
    if (
      applyPrediction &&
      !window.confirm(
        'Застосувати новий прогноз до поточної категорії та пріоритету?',
      )
    ) {
      return
    }

    await execute(async () => {
      await ticketsApi.classify(
        ticket.id,
        applyPrediction,
      )
    }, 'Повторну класифікацію виконано.')
  }

  const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm disabled:opacity-50'

  return (
    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold">
          Управління зверненням
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Ручне коригування результатів та статусу
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {message && (
        <div
          role="status"
          className="rounded-lg bg-green-50 p-3 text-sm text-green-700"
        >
          {message}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <label>
          <span className="mb-2 block text-sm font-medium">
            Категорія
          </span>

          <select
            value={category}
            disabled={pending}
            onChange={(event) =>
              setCategory(event.target.value)
            }
            className={inputClass}
          >
            {!ticket.category && (
              <option value="">
                Не визначено
              </option>
            )}

            {Object.entries(CATEGORIES).map(
              ([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ),
            )}
          </select>
        </label>

        <label>
          <span className="mb-2 block text-sm font-medium">
            Пріоритет
          </span>

          <select
            value={priority}
            disabled={pending}
            onChange={(event) =>
              setPriority(event.target.value)
            }
            className={inputClass}
          >
            {!ticket.priority && (
              <option value="">
                Не визначено
              </option>
            )}

            {Object.entries(PRIORITIES).map(
              ([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ),
            )}
          </select>
        </label>

        <label>
          <span className="mb-2 block text-sm font-medium">
            Статус
          </span>

          <select
            value={status}
            disabled={pending}
            onChange={(event) =>
              setStatus(event.target.value)
            }
            className={inputClass}
          >
            {Object.entries(STATUSES).map(
              ([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ),
            )}
          </select>
        </label>
      </div>

      <button
        onClick={() => void saveChanges()}
        disabled={pending || !hasChanges}
        className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {pending
          ? 'Обробка...'
          : 'Зберегти зміни'}
      </button>

      {ticket.requires_review && (
        <div className="space-y-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-medium text-amber-800">
            Звернення потребує ручної перевірки.
          </p>

          <button
            onClick={() => void confirmReview()}
            disabled={pending || hasChanges}
            className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50"
          >
            Підтвердити перевірку
          </button>
        </div>
      )}

      <div className="space-y-4 border-t border-slate-200 pt-5">
        <h3 className="font-semibold">
          Повторна класифікація
        </h3>

        <p className="text-sm leading-relaxed text-slate-500">
          Система повторно проаналізує оригінальний
          текст звернення. Попередні результати
          класифікації залишаться в історії.
        </p>

        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            checked={applyPrediction}
            disabled={pending}
            onChange={(event) =>
              setApplyPrediction(event.target.checked)
            }
            className="mt-0.5 h-4 w-4 accent-blue-600"
          />

          Застосувати нову категорію та пріоритет
          до поточного звернення
        </label>

        <button
          onClick={() => void reclassify()}
          disabled={pending || hasChanges}
          className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50"
        >
          ↻ Повторна класифікація
        </button>
      </div>
    </section>
  )
}