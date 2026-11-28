import { createContext } from 'react'
import type { User, LoginInput, RegisterInput } from '../types'

export interface AuthContextValue {
  user: User | null
  loading: boolean
  login: (data: LoginInput) => Promise<void>
  register: (data: RegisterInput) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)