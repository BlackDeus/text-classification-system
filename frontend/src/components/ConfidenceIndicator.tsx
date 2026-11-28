import { formatConfidence } from '../utils/formatters'

interface Props {
  value: number | null
}

export default function ConfidenceIndicator({
  value,
}: Props) {
  const percentage = Math.min(
    100,
    Math.max(0, (value ?? 0) * 100),
  )

  const color =
    value === null
      ? '#64748b'
      : value >= 0.7
        ? '#15803d'
        : value >= 0.5
          ? '#ca8a04'
          : '#dc2626'

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-slate-500">
          Впевненість моделі
        </span>

        <span
          className="font-semibold"
          style={{ color }}
        >
          {formatConfidence(value)}
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="Впевненість моделі"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={
          value === null ? undefined : percentage
        }
        aria-valuetext={formatConfidence(value)}
        className="h-2 overflow-hidden rounded-full bg-slate-200"
      >
        <div
          className="h-full rounded-full transition-all"
          style={{
            width: `${percentage}%`,
            backgroundColor: color,
          }}
        />
      </div>
    </div>
  )
}