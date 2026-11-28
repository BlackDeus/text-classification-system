import { api } from './client'
import type {
  User,
  LoginInput,
  RegisterInput,
  TokenResponse,
} from '../types'

export const authApi = {
  login(data: LoginInput) {
    return api<TokenResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  register(data: RegisterInput) {
    return api<User>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  me() {
    return api<User>('/auth/me')
  },
}