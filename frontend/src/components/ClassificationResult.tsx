import type {
  ClassificationResult as Result,
} from '../types'

import {
  CATEGORIES,
  RULE_NAMES,
} from '../utils/constants'

import {
  getLabel,
  formatConfidence,
} from '../utils/formatters'

import ConfidenceIndicator from './ConfidenceIndicator'
import PriorityBadge from './PriorityBadge'

interface Props {
  result: Result
}

export default function ClassificationResult({
  result,
}: Props) {
  const probabilities = Object.entries(
    result.probabilities ?? {},
  ).sort((a, b) => b[1] - a[1])

  return (
    <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold">
          Результат автоматичної класифікації
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Результати аналізу тексту моделлю машинного навчання
        </p>
      </div>

      {result.requires_review && (
        <div
          role="alert"
          className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
        >
          Результат потребує ручної перевірки оператором.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg bg-slate-50 p-4">
          <p className="text-sm text-slate-500">
            Прогнозована категорія
          </p>

          <p className="mt-2 font-semibold">
            {getLabel(
              CATEGORIES,
              result.predicted_category,
            )}
          </p>
        </div>

        <div className="rounded-lg bg-slate-50 p-4">
          <p className="mb-2 text-sm text-slate-500">
            Прогнозований пріоритет
          </p>

          <PriorityBadge
            code={result.predicted_priority}
          />
        </div>
      </div>

      <ConfidenceIndicator value={result.confidence} />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg bg-slate-50 p-4">
          <p className="text-xs text-slate-500">
            Оцінка пріоритету
          </p>

          <p className="mt-2 text-xl font-bold">
            {result.priority_score}
          </p>
        </div>

        <div className="rounded-lg bg-slate-50 p-4">
          <p className="text-xs text-slate-500">
            Час обробки
          </p>

          <p className="mt-2 text-xl font-bold">
            {result.processing_time_ms.toFixed(2)} мс
          </p>
        </div>

        <div className="rounded-lg bg-slate-50 p-4">
          <p className="text-xs text-slate-500">
            Версія моделі
          </p>

          <p className="mt-2 text-xl font-bold">
            {result.model_version}
          </p>
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold">
          Спрацьовані правила пріоритетності
        </h3>

        {result.matched_rules.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {result.matched_rules.map((rule) => (
              <span
                key={rule}
                className="rounded-md bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700"
              >
                {getLabel(RULE_NAMES, rule)}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            Додаткові правила не спрацювали.
          </p>
        )}
      </div>

      {probabilities.length > 0 && (
        <div>
          <h3 className="mb-4 text-sm font-semibold">
            Розподіл ймовірностей за категоріями
          </h3>

          <div className="space-y-3">
            {probabilities.map(([code, value]) => (
              <div key={code} className="space-y-1">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span>
                    {getLabel(CATEGORIES, code)}
                  </span>

                  <span className="font-medium">
                    {formatConfidence(value)}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${value * 100}%`,
                      backgroundColor:
                        code === result.predicted_category
                          ? '#2563eb'
                          : '#94a3b8',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}