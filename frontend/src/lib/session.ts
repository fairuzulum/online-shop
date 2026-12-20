import type { Role } from './types'

export interface Session {
  accessToken: string
  refreshToken: string
  email: string
  role: Role
}

const STORAGE_KEY = 'loka.session.v1'
const SESSION_EVENT = 'loka:session'
const ROLES: Role[] = ['ADMIN', 'CUSTOMER']

export function loadSession(): Session | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<Session>
    if (
      typeof parsed.accessToken !== 'string' ||
      typeof parsed.refreshToken !== 'string' ||
      typeof parsed.email !== 'string' ||
      !ROLES.includes(parsed.role as Role)
    ) {
      return null
    }
    return parsed as Session
  } catch {
    return null
  }
}

export function saveSession(session: Session | null): void {
  if (session) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  } else {
    window.localStorage.removeItem(STORAGE_KEY)
  }
  window.dispatchEvent(new CustomEvent<Session | null>(SESSION_EVENT, { detail: session }))
}

export function onSessionChange(listener: (session: Session | null) => void): () => void {
  const handler = (event: Event) => {
    listener((event as CustomEvent<Session | null>).detail)
  }
  window.addEventListener(SESSION_EVENT, handler)
  return () => window.removeEventListener(SESSION_EVENT, handler)
}
