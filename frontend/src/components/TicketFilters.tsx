import type { FilterValues } from '../types/filters'
import {
  CATEGORIES,
  PRIORITIES,
  STATUSES,
} from '../utils/constants'





interface Props {
  filters: FilterValues
  onChange: (filters: FilterValues) => void
  onReset: () => void
}

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm'

export default function TicketFilters({
  filters,
  onChange,
  onReset,
}: Props) {
  function update<K extends keyof FilterValues>(
    key: K,
    value: FilterValues[K],
  ) {
    onChange({
      ...filters,
      [key]: value,
    })
  }

  const selectFields = [
    {
      key: 'category' as const,
      label: 'Категорія',
      options: CATEGORIES,
    },
    {
      key: 'priority' as const,
      label: 'Пріоритет',
      options: PRIORITIES,
    },
    {
      key: 'status' as const,
      label: 'Статус',
      options: STATUSES,
    },
  ]

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">
          Пошук та фільтрація
        </h2>

        <button
          onClick={onReset}
          className="text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          Скинути фільтри
        </button>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">
          Пошук
        </span>

        <input
          type="search"
          value={filters.search}
          onChange={(event) =>
            update('search', event.target.value)
          }
          placeholder="Пошук за заголовком або текстом..."
          className={inputClass}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {selectFields.map((field) => (
          <label key={field.key}>
            <span className="mb-1.5 block text-sm font-medium">
              {field.label}
            </span>

            <select
              value={filters[field.key]}
              onChange={(event) =>
                update(field.key, event.target.value)
              }
              className={inputClass}
            >
              <option value="">Усі</option>

              {Object.entries(field.options).map(
                ([code, name]) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ),
              )}
            </select>
          </label>
        ))}

        <label>
          <span className="mb-1.5 block text-sm font-medium">
            Дата від
          </span>

          <input
            type="date"
            value={filters.dateFrom}
            max={filters.dateTo || undefined}
            onChange={(event) =>
              update('dateFrom', event.target.value)
            }
            className={inputClass}
          />
        </label>

        <label>
          <span className="mb-1.5 block text-sm font-medium">
            Дата до
          </span>

          <input
            type="date"
            value={filters.dateTo}
            min={filters.dateFrom || undefined}
            onChange={(event) =>
              update('dateTo', event.target.value)
            }
            className={inputClass}
          />
        </label>

        <label>
          <span className="mb-1.5 block text-sm font-medium">
            Сортування
          </span>

          <select
            value={filters.sortOrder}
            onChange={(event) =>
              update(
                'sortOrder',
                event.target.value as 'asc' | 'desc',
              )
            }
            className={inputClass}
          >
            <option value="desc">
              Спочатку нові
            </option>

            <option value="asc">
              Спочатку старі
            </option>
          </select>
        </label>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={filters.requiresReview}
          onChange={(event) =>
            update(
              'requiresReview',
              event.target.checked,
            )
          }
          className="h-4 w-4 accent-blue-600"
        />

        Потребують ручної перевірки
      </label>
    </section>
  )
}
