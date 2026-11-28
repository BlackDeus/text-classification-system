import {
  PRIORITIES,
  PRIORITY_COLORS,
} from '../utils/constants'

import { getLabel } from '../utils/formatters'

export default function PriorityBadge({
  code,
}: {
  code: string | null
}) {
  const color =
    PRIORITY_COLORS[code ?? ''] ?? '#64748b'

  return (
    <span
      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium"
      style={{
        color,
        backgroundColor: `${color}15`,
      }}
    >
      <span
        aria-hidden="true"
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
      />

      {getLabel(PRIORITIES, code)}
    </span>
  )
}