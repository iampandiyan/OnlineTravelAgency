'use client'

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

export type UserRole = 'SUPER_ADMIN' | 'HOTEL_PARTNER' | 'GUEST'

export interface AuthUser {
  sub: string
  role: UserRole
}

interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  isLoading: boolean
  login: (token: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function parseJwt(token: string): AuthUser {
  const base64 = token.split('.')[1]
  const decoded = JSON.parse(atob(base64))
  return { sub: decoded.sub, role: decoded.role as UserRole }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Hydrate from localStorage once on mount (client-only)
  useEffect(() => {
    const stored = localStorage.getItem('ota_token')
    if (stored) {
      try {
        setToken(stored)
        setUser(parseJwt(stored))
      } catch {
        localStorage.removeItem('ota_token')
      }
    }
    setIsLoading(false)
  }, [])

  const login = (newToken: string) => {
    localStorage.setItem('ota_token', newToken)
    setToken(newToken)
    setUser(parseJwt(newToken))
  }

  const logout = () => {
    localStorage.removeItem('ota_token')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>')
  return ctx
}
