interface Props {
  title: string
  value: string | number
  description: string
  icon: string
  color?: string
}

export default function StatCard({
  title,
  value,
  description,
  icon,
  color = '#2563eb',
}: Props) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xl"
          style={{
            color,
            backgroundColor: `${color}15`,
          }}
        >
          {icon}
        </div>
      </div>

      <p
        className="mt-3 text-3xl font-bold"
        style={{ color }}
      >
        {value}
      </p>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </div>
  )
}