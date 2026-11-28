import {
  useCallback,
  useEffect,
  useState,
} from 'react'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
} from 'recharts'

import { Link } from 'react-router-dom'

import { useAuth } from '../context/useAuth'
import { statisticsApi } from '../api/statistics'
import type { Statistics } from '../types'

import StatCard from '../components/StatCard'
import DistributionChart from '../components/DistributionChart'

import {
  PRIORITY_COLORS,
  STATUS_COLORS,
} from '../utils/constants'

import {
  formatConfidence,
  getErrorMessage,
} from '../utils/formatters'

export default function DashboardPage() {
  const { user } = useAuth()

  const [statistics, setStatistics] =
    useState<Statistics | null>(null)

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const loadStatistics = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const data = await statisticsApi.get()
      setStatistics(data)
    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
  let active = true

  statisticsApi.get()
    .then((data) => {
      if (active) {
        setStatistics(data)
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
}, [])

  const categoryData =
    statistics?.by_category.map((item) => ({
      ...item,
      shortName:
        item.code === 'account_issue'
          ? 'Обліковий запис'
          : item.code === 'billing'
            ? 'Фінанси та оплата'
            : item.name,
    })) ?? []

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Інформаційна панель
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {user?.role === 'user'
              ? 'Огляд та аналітика ваших звернень'
              : 'Огляд та аналітика всіх звернень системи'}
          </p>
        </div>

        <button
          onClick={() => void loadStatistics()}
          disabled={loading}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100 disabled:opacity-50"
        >
          {loading ? 'Оновлення...' : '↻ Оновити'}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {loading && !statistics && (
        <div
          role="status"
          className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500"
        >
          Завантаження статистики...
        </div>
      )}

      {statistics && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Усього звернень"
              value={statistics.total}
              description="Зареєстровані звернення"
              icon="☷"
            />

            <StatCard
              title="Потребують перевірки"
              value={statistics.requires_review}
              description="Необхідне ручне опрацювання"
              icon="!"
              color="#ca8a04"
            />

            <StatCard
              title="Середня впевненість"
              value={formatConfidence(
                statistics.mean_confidence,
              )}
              description="Впевненість моделі класифікації"
              icon="%"
              color="#15803d"
            />

            <StatCard
              title="Ручні коригування"
              value={statistics.manual_corrections}
              description="Коригування результатів"
              icon="✎"
              color="#7c3aed"
            />
          </div>

          <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-1 font-semibold">
              Розподіл за категоріями
            </h2>

            <p className="mb-5 text-sm text-slate-500">
              Кількість звернень за тематичними категоріями
            </p>

            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryData}
                  layout="vertical"
                  margin={{
                    top: 5,
                    right: 15,
                    left: 5,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#e2e8f0"
                  />

                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 12 }}
                  />

                  <YAxis
                    type="category"
                    dataKey="shortName"
                    width={125}
                    tick={{ fontSize: 11 }}
                  />

                  <Tooltip />

                  <Bar
                    dataKey="count"
                    name="Кількість звернень"
                    fill="#2563eb"
                    radius={[0, 5, 5, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <div className="grid gap-4 xl:grid-cols-2">
            <DistributionChart
              title="Розподіл за пріоритетами"
              data={statistics.by_priority}
              colors={PRIORITY_COLORS}
            />

            <DistributionChart
              title="Розподіл за статусами"
              data={statistics.by_status}
              colors={STATUS_COLORS}
            />
          </div>

          <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-1 font-semibold">
              Динаміка надходження звернень
            </h2>

            <p className="mb-5 text-sm text-slate-500">
              Кількість зареєстрованих звернень за датами
            </p>

            {statistics.trend.length === 0 ? (
              <div className="flex h-64 items-center justify-center text-sm text-slate-400">
                Немає даних для відображення
              </div>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={statistics.trend}
                    margin={{
                      top: 15,
                      right: 20,
                      left: 0,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e2e8f0"
                    />

                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 12 }}
                    />

                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12 }}
                      width={35}
                    />

                    <Tooltip />

                    <Line
                      type="monotone"
                      dataKey="count"
                      name="Кількість звернень"
                      stroke="#2563eb"
                      strokeWidth={3}
                      dot={{ r: 5 }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-blue-100 bg-blue-50 p-5">
            <div>
              <h2 className="font-semibold text-blue-900">
                Робота зі зверненнями
              </h2>

              <p className="mt-1 text-sm text-blue-700">
                Створюйте та переглядайте текстові звернення,
                результати їх класифікації та опрацювання.
              </p>
            </div>

            <Link
              to="/tickets"
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Перейти до звернень
            </Link>
          </section>
        </>
      )}
    </div>
  )
}