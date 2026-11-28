import {
  STATUSES,
  STATUS_COLORS,
} from '../utils/constants'

import { getLabel } from '../utils/formatters'

export default function StatusBadge({
  code,
}: {
  code: string
}) {
  const color =
    STATUS_COLORS[code] ?? '#64748b'

  return (
    <span
      className="inline-flex whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium"
      style={{
        color,
        backgroundColor: `${color}15`,
      }}
    >
      {getLabel(STATUSES, code)}
    </span>
  )
}