interface Props {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

export default function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}: Props) {
  const totalPages = Math.max(
    1,
    Math.ceil(total / pageSize),
  )

  const first = total === 0
    ? 0
    : (page - 1) * pageSize + 1

  const last = Math.min(page * pageSize, total)

  const buttonClass =
    'rounded-md border border-slate-200 px-3 py-2 text-sm hover:bg-slate-100 disabled:opacity-40'

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 p-4">
      <div className="flex flex-wrap items-center gap-4">
        <p className="text-sm text-slate-500">
          Показано {first}–{last} із {total}
        </p>

        <label className="flex items-center gap-2 text-sm text-slate-500">
          На сторінці:

          <select
            value={pageSize}
            onChange={(event) =>
              onPageSizeChange(Number(event.target.value))
            }
            className="rounded-md border border-slate-300 bg-white px-2 py-1"
          >
            {[5, 10, 20, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center gap-2">
        <button
          aria-label="Перша сторінка"
          disabled={page <= 1}
          onClick={() => onPageChange(1)}
          className={buttonClass}
        >
          «
        </button>

        <button
          aria-label="Попередня сторінка"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className={buttonClass}
        >
          ‹
        </button>

        <span className="px-2 text-sm font-medium">
          {page} / {totalPages}
        </span>

        <button
          aria-label="Наступна сторінка"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className={buttonClass}
        >
          ›
        </button>

        <button
          aria-label="Остання сторінка"
          disabled={page >= totalPages}
          onClick={() => onPageChange(totalPages)}
          className={buttonClass}
        >
          »
        </button>
      </div>
    </div>
  )
}