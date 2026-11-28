import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'

import type { Distribution } from '../types'

interface Props {
  title: string
  data: Distribution[]
  colors: Record<string, string>
}

export default function DistributionChart({
  title,
  data,
  colors,
}: Props) {
  const total = data.reduce(
    (sum, item) => sum + item.count,
    0,
  )

  const chartData = data.filter(
    (item) => item.count > 0,
  )

  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-base font-semibold">
        {title}
      </h2>

      {total === 0 ? (
        <div className="flex h-56 items-center justify-center text-sm text-slate-400">
          Немає даних для відображення
        </div>
      ) : (
        <div className="relative h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={58}
                outerRadius={88}
                paddingAngle={chartData.length > 1 ? 3 : 0}
                stroke="none"
              >
                {chartData.map((item) => (
                  <Cell
                    key={item.code}
                    fill={colors[item.code] ?? '#64748b'}
                  />
                ))}
              </Pie>

              <Tooltip />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold">
              {total}
            </span>

            <span className="text-xs text-slate-500">
              Звернення
            </span>
          </div>
        </div>
      )}

      <div className="mt-4 space-y-3">
        {data.map((item) => (
          <div
            key={item.code}
            className="flex items-center gap-3 text-sm"
          >
            <span
              className="h-3 w-3 shrink-0 rounded-full"
              style={{
                backgroundColor:
                  colors[item.code] ?? '#64748b',
              }}
            />

            <span className="flex-1 text-slate-600">
              {item.name}
            </span>

            <span className="font-semibold">
              {item.count}
            </span>

            <span className="w-12 text-right text-xs text-slate-400">
              {total
                ? Math.round((item.count / total) * 100)
                : 0}%
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}