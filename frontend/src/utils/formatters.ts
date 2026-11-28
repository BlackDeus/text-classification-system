export function formatDate(value: string): string {
  return new Intl.DateTimeFormat('uk-UA', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export function formatConfidence(
  value: number | null,
): string {
  if (value === null) {
    return 'Не визначено'
  }

  return new Intl.NumberFormat('uk-UA', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

export function getLabel(
  dictionary: Record<string, string>,
  code: string | null,
): string {
  if (code === null) {
    return 'Не визначено'
  }

  return dictionary[code] ?? code
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Виникла невідома помилка'
}