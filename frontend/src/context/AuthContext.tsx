import { useQueryClient } from '@tanstack/react-query'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { api } from '../lib/api'
import { loadSession, onSessionChange, saveSession, type Session } from '../lib/session'

interface AuthContextValue {
  session: Session | null
  isAuthenticated: boolean
  isAdmin: boolean
  login: (email: string, password: string) => Promise<Session>
  register: (name: string, email: string, password: string) => Promise<Session>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => loadSession())
  const queryClient = useQueryClient()

  useEffect(() => onSessionChange(setSession), [])

  const login = useCallback(async (email: string, password: string) => {
    const auth = await api.auth.login(email, password)
    const next: Session = {
      accessToken: auth.accessToken,
      refreshToken: auth.refreshToken,
      email: auth.email,
      role: auth.role,
    }
    saveSession(next)
    return next
  }, [])

  const register = useCallback(async (name: string, email: string, password: string) => {
    const auth = await api.auth.register(name, email, password)
    const next: Session = {
      accessToken: auth.accessToken,
      refreshToken: auth.refreshToken,
      email: auth.email,
      role: auth.role,
    }
    saveSession(next)
    return next
  }, [])

  const logout = useCallback(() => {
    saveSession(null)
    queryClient.clear()
  }, [queryClient])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: session !== null,
      isAdmin: session?.role === 'ADMIN',
      login,
      register,
      logout,
    }),
    [session, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return context
}
