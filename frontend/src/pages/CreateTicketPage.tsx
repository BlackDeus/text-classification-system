import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'

import { ticketsApi } from '../api/tickets'
import type { Ticket } from '../types'

import ClassificationResult from '../components/ClassificationResult'
import StatusBadge from '../components/StatusBadge'

import { getErrorMessage } from '../utils/formatters'

export default function CreateTicketPage() {
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')

  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  const [createdTicket, setCreatedTicket] =
    useState<Ticket | null>(null)

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (pending) {
      return
    }

    setError('')

    if (!title.trim() || !text.trim()) {
      setError('Заповніть усі обов’язкові поля.')
      return
    }

    if (title.length > 255 || text.length > 5000) {
      setError('Перевищено допустиму довжину тексту.')
      return
    }

    setPending(true)

    try {
      const ticket = await ticketsApi.create({
        title,
        text,
      })

      setCreatedTicket(ticket)
    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setPending(false)
    }
  }

  function resetForm() {
    setTitle('')
    setText('')
    setError('')
    setCreatedTicket(null)
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          to="/tickets"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          ← До списку звернень
        </Link>

        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          Нове звернення
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Створення та автоматична класифікація текстового звернення
        </p>
      </div>

      {!createdTicket && (
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold">
            Інформація про звернення
          </h2>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="ticket-title"
              className="mb-2 block text-sm font-medium"
            >
              Заголовок *
            </label>

            <input
              id="ticket-title"
              type="text"
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              placeholder="Коротко опишіть проблему"
              required
              maxLength={255}
              disabled={pending}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm disabled:bg-slate-50"
            />

            <p className="mt-1 text-right text-xs text-slate-500">
              {title.length} / 255
            </p>
          </div>

          <div>
            <label
              htmlFor="ticket-text"
              className="mb-2 block text-sm font-medium"
            >
              Текст звернення *
            </label>

            <textarea
              id="ticket-text"
              value={text}
              onChange={(event) =>
                setText(event.target.value)
              }
              placeholder="Детально опишіть ваше звернення..."
              required
              maxLength={5000}
              rows={8}
              disabled={pending}
              className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 text-sm disabled:bg-slate-50"
            />

            <p className="mt-1 text-right text-xs text-slate-500">
              {text.length} / 5000
            </p>
          </div>

          <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
            <h3 className="text-sm font-semibold text-blue-800">
              Автоматичний аналіз
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-blue-700">
              Після створення звернення система автоматично
              визначить його категорію, пріоритет та
              необхідність ручної перевірки.
            </p>

            <p className="mt-2 text-xs text-blue-600">
              Не зазначайте у зверненні паролі та інші
              конфіденційні дані.
            </p>
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
            <Link
              to="/tickets"
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium hover:bg-slate-50"
            >
              Скасувати
            </Link>

            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {pending
                ? 'Аналіз звернення...'
                : 'Створити звернення'}
            </button>
          </div>
        </form>
      )}

      {createdTicket && (
        <>
          <div
            role="status"
            className="rounded-xl border border-green-200 bg-green-50 p-5"
          >
            <h2 className="font-semibold text-green-800">
              Звернення успішно створено
            </h2>

            <p className="mt-2 text-sm text-green-700">
              Звернення №{createdTicket.id} збережено
              в системі.
            </p>
          </div>

          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="break-words text-lg font-semibold">
                {createdTicket.title}
              </h2>

              <StatusBadge code={createdTicket.status} />
            </div>

            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">
              {createdTicket.text}
            </p>
          </section>

          {createdTicket.classification ? (
            <ClassificationResult
              result={createdTicket.classification}
            />
          ) : (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              Результат автоматичної класифікації
              недоступний. Звернення збережено.
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <Link
              to={`/tickets/${createdTicket.id}`}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Переглянути звернення
            </Link>

            <button
              onClick={resetForm}
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium hover:bg-slate-50"
            >
              Створити ще одне
            </button>

            <Link
              to="/tickets"
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium hover:bg-slate-50"
            >
              До списку звернень
            </Link>
          </div>
        </>
      )}
    </div>
  )
}