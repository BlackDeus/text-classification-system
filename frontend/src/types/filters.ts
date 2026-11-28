export interface FilterValues {
  search: string
  category: string
  priority: string
  status: string
  dateFrom: string
  dateTo: string
  requiresReview: boolean
  sortOrder: 'asc' | 'desc'
}

export const initialFilters: FilterValues = {
  search: '',
  category: '',
  priority: '',
  status: '',
  dateFrom: '',
  dateTo: '',
  requiresReview: false,
  sortOrder: 'desc',
}