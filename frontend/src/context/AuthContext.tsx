import {
  useCallback,
  useEffect,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import type { User, LoginInput, RegisterInput } from '../types'
import { authApi } from '../api/auth'
import { getToken, setToken, removeToken } from '../api/client'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const logout = useCallback(() => {
    removeToken()
    setUser(null)
  }, [])

  useEffect(() => {
    let active = true

    async function initialize() {
      try {
        if (getToken()) {
          const currentUser = await authApi.me()

          if (active) {
            setUser(currentUser)
          }
        }
      } catch {
        if (active) {
          logout()
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void initialize()

    window.addEventListener('auth:expired', logout)

    return () => {
      active = false
      window.removeEventListener('auth:expired', logout)
    }
  }, [logout])

  async function login(data: LoginInput) {
    const response = await authApi.login(data)

    setToken(response.access_token)

    try {
      const currentUser = await authApi.me()
      setUser(currentUser)
    } catch (error) {
      logout()
      throw error
    }
  }

  async function register(data: RegisterInput) {
    await authApi.register(data)

    await login({
      email: data.email,
      password: data.password,
    })
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}