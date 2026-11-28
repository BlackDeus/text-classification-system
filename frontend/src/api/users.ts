import { api } from './client'
import type {
  User,
  Role,
  PaginatedResponse,
} from '../types'

export const usersApi = {
  list(page = 1, pageSize = 20) {
    return api<PaginatedResponse<User>>(
      `/users?page=${page}&page_size=${pageSize}`,
    )
  },

  updateRole(id: number, code: Role) {
    return api<User>(`/users/${id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ code }),
    })
  },

  updateStatus(id: number, is_active: boolean) {
    return api<User>(`/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active }),
    })
  },
}