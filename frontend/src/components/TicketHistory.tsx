import type {
  TicketHistory as HistoryItem,
} from '../types'

import {
  CATEGORIES,
  PRIORITIES,
  STATUSES,
} from '../utils/constants'

import {
  formatDate,
  getLabel,
} from '../utils/formatters'

const FIELD_NAMES: Record<string, string> = {
  category: 'Категорія',
  priority: 'Пріоритет',
  status: 'Статус',
  requires_review: 'Ручна перевірка',
}

function formatValue(
  field: string,
  value: string | null,
) {
  if (value === null) {
    return 'Не визначено'
  }

  switch (field) {
    case 'category':
      return getLabel(CATEGORIES, value)

    case 'priority':
      return getLabel(PRIORITIES, value)

    case 'status':
      return getLabel(STATUSES, value)

    case 'requires_review':
      return value.toLowerCase() === 'true'
        ? 'Потрібна'
        : 'Не потрібна'

    default:
      return value
  }
}

interface Props {
  items: HistoryItem[]
}

export default function TicketHistory({
  items,
}: Props) {
  const sortedItems = [...items].sort(
    (a, b) =>
      new Date(b.created_at).getTime() -
      new Date(a.created_at).getTime(),
  )

  return (
    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold">
          Історія змін
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Журнал ручних коригувань звернення
        </p>
      </div>

      {sortedItems.length === 0 ? (
        <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
          Історія змін відсутня.
        </p>
      ) : (
        <div className="space-y-4">
          {sortedItems.map((item) => (
            <div
              key={item.id}
              className="border-l-2 border-blue-200 pl-4"
            >
              <p className="text-sm font-semibold">
                {FIELD_NAMES[item.field_name] ??
                  item.field_name}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                <span className="rounded bg-slate-100 px-2 py-1 text-slate-600">
                  {formatValue(
                    item.field_name,
                    item.old_value,
                  )}
                </span>

                <span className="text-slate-400">
                  →
                </span>

                <span className="rounded bg-blue-50 px-2 py-1 text-blue-700">
                  {formatValue(
                    item.field_name,
                    item.new_value,
                  )}
                </span>
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Користувач №{item.user_id}
                {' · '}
                {formatDate(item.created_at)}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}