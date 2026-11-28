export type Role = 'user' | 'operator' | 'admin'

export interface User {
  id: number
  email: string
  full_name: string
  role: Role
  is_active: boolean
}

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput extends LoginInput {
  full_name: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
}

export interface ClassificationResult {
  id: number
  predicted_category: string | null
  predicted_priority: string | null
  confidence: number | null
  probabilities: Record<string, number>
  priority_score: number
  matched_rules: string[]
  requires_review: boolean
  model_version: string
  processing_time_ms: number
  created_at: string
}

export interface Ticket {
  id: number
  user_id: number
  title: string
  text: string
  category: string | null
  priority: string | null
  status: string
  requires_review: boolean
  created_at: string
  updated_at: string
  classification?: ClassificationResult | null
  classification_results?: ClassificationResult[]
}

export interface TicketHistory {
  id: number
  user_id: number
  field_name: string
  old_value: string | null
  new_value: string | null
  created_at: string
}

export interface TicketInput {
  title: string
  text: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
}

export interface Distribution {
  code: string
  name: string
  count: number
}

export interface Statistics {
  total: number
  requires_review: number
  by_category: Distribution[]
  by_priority: Distribution[]
  by_status: Distribution[]
  trend: {
    date: string
    count: number
  }[]
  mean_confidence: number | null
  manual_corrections: number
}

export interface Category {
  id: number
  code: string
  name: string
}

export interface TicketQuery {
  search?: string
  category?: string
  priority?: string
  status?: string
  date_from?: string
  date_to?: string
  page?: number
  page_size?: number
  sort_by?: string
  sort_order?: 'asc' | 'desc'
  requires_review?: boolean
}