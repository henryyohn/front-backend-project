import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'

export type AuthUser = { id: string; username: string }

type AuthState = {
  user: AuthUser | null
  token: string | null
  loading: boolean
  loginWithPassword: (username: string, password: string) => Promise<void>
  registerWithPassword: (username: string, password: string) => Promise<void>
  logout: () => void
  setTokenFromOAuth: (token: string) => Promise<void>
}

const Ctx = createContext<AuthState | null>(null)

function setToken(token: string | null) {
  if (!token) localStorage.removeItem('token')
  else localStorage.setItem('token', token)
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(() => localStorage.getItem('token'))
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        if (!token) {
          if (!cancelled) setUser(null)
          return
        }
        const me = await api.auth.me()
        if (!cancelled) setUser(me.user)
      } catch {
        if (!cancelled) {
          setToken(null)
          setTokenState(null)
          setUser(null)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [token])

  const value = useMemo<AuthState>(
    () => ({
      user,
      token,
      loading,
      loginWithPassword: async (username, password) => {
        const r = await api.auth.login(username, password)
        setToken(r.token)
        setTokenState(r.token)
        setUser(r.user)
      },
      registerWithPassword: async (username, password) => {
        const r = await api.auth.register(username, password)
        setToken(r.token)
        setTokenState(r.token)
        setUser(r.user)
      },
      logout: () => {
        setToken(null)
        setTokenState(null)
        setUser(null)
      },
      setTokenFromOAuth: async (t: string) => {
        setToken(t)
        setTokenState(t)
        const me = await api.auth.me()
        setUser(me.user)
      },
    }),
    [user, token, loading]
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}


