import { api } from './client'

import type {
  Ticket,
  TicketInput,
  TicketHistory,
  TicketQuery,
  PaginatedResponse,
  Category,
} from '../types'

export const ticketsApi = {
  list(query: TicketQuery = {}, signal?: AbortSignal) {
    const params = new URLSearchParams()

    Object.entries(query).forEach(([key, value]) => {
      if (
        value !== undefined &&
        value !== null &&
        value !== ''
      ) {
        params.set(key, String(value))
      }
    })

    return api<PaginatedResponse<Ticket>>(
      `/tickets?${params.toString()}`,
      { signal },
    )
  },

  get(id: number) {
    return api<Ticket>(`/tickets/${id}`)
  },

  create(data: TicketInput) {
    return api<Ticket>('/tickets', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  updateStatus(id: number, code: string) {
    return api<Ticket>(`/tickets/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ code }),
    })
  },

  updateCategory(id: number, code: string) {
    return api<Ticket>(`/tickets/${id}/category`, {
      method: 'PATCH',
      body: JSON.stringify({ code }),
    })
  },

  updatePriority(id: number, code: string) {
    return api<Ticket>(`/tickets/${id}/priority`, {
      method: 'PATCH',
      body: JSON.stringify({ code }),
    })
  },

  history(id: number) {
    return api<TicketHistory[]>(
      `/tickets/${id}/history`,
    )
  },

  classify(id: number, apply = false) {
    return api<Ticket>(`/tickets/${id}/classify`, {
      method: 'POST',
      body: JSON.stringify({ apply }),
    })
  },

  confirmReview(id: number) {
    return api<{
      id: number
      requires_review: boolean
    }>(`/tickets/${id}/review`, {
      method: 'PATCH',
    })
  },

  categories() {
    return api<Category[]>('/categories')
  },
}