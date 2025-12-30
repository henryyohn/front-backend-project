import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from './state/auth'
import { api } from './lib/api'
import { useEffect, useState } from 'react'

import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { WishesPage } from './pages/WishesPage'
import { WishDetailPage } from './pages/WishDetailPage'
import { WishEditPage } from './pages/WishEditPage'
import { OAuthCallbackPage } from './pages/OAuthCallbackPage'

function Shell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth()
  const nav = useNavigate()

  return (
    <div className="min-h-full bg-zinc-50 text-zinc-900">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-lg font-semibold">
            Wishlist
          </Link>
          <div className="flex items-center gap-3">
            {loading ? (
              <span className="text-sm text-zinc-500">加载中…</span>
            ) : user ? (
              <>
                <span className="text-sm text-zinc-600">你好，{user.username}</span>
                <button
                  className="rounded-md border px-3 py-1.5 text-sm hover:bg-zinc-50"
                  onClick={() => {
                    logout()
                    nav('/login')
                  }}
                >
                  退出
                </button>
              </>
            ) : (
              <>
                <Link className="text-sm text-zinc-700 hover:underline" to="/login">
                  登录
                </Link>
                <Link className="text-sm text-zinc-700 hover:underline" to="/register">
                  注册
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  )
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="text-sm text-zinc-500">加载中…</div>
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  const [health, setHealth] = useState<string>('')
  const loc = useLocation()
  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setHealth(d?.time ? `API OK (${d.time})` : 'API OK'))
      .catch(() => setHealth('API 不可用'))
  }, [])

  const isAuthRoute = loc.pathname === '/login' || loc.pathname === '/register' || loc.pathname === '/oauth/callback'

  return (
    <>
      {isAuthRoute ? null : (
        <Shell>
          <div className="mb-4 text-xs text-zinc-500">{health}</div>
          <Routes>
            <Route path="/" element={<Navigate to="/wishes" replace />} />
            <Route
              path="/wishes"
              element={
                <RequireAuth>
                  <WishesPage />
                </RequireAuth>
              }
            />
            <Route
              path="/wishes/new"
              element={
                <RequireAuth>
                  <WishEditPage mode="create" />
                </RequireAuth>
              }
            />
            <Route
              path="/wishes/:id"
              element={
                <RequireAuth>
                  <WishDetailPage />
                </RequireAuth>
              }
            />
            <Route
              path="/wishes/:id/edit"
              element={
                <RequireAuth>
                  <WishEditPage mode="edit" />
                </RequireAuth>
              }
            />
          </Routes>
        </Shell>
      )}

      {isAuthRoute ? (
        <Routes>
          <Route path="/login" element={<LoginPage googleUrl={api.auth.googleStartUrl()} wechatUrl={api.auth.wechatStartUrl()} />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/oauth/callback" element={<OAuthCallbackPage />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      ) : null}
    </>
  )
}
