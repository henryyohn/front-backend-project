import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../state/auth'
import { AuthLayout } from '../components/AuthLayout'

export function RegisterPage() {
  const { registerWithPassword } = useAuth()
  const nav = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  return (
    <AuthLayout active="register">
      <form
        className="flex flex-col gap-4 px-4 py-5"
        onSubmit={async (e) => {
          e.preventDefault()
          setError(null)
          setLoading(true)
          try {
            await registerWithPassword(username, password)
            nav('/wishes')
          } catch (err) {
            setError(String(err instanceof Error ? err.message : err))
          } finally {
            setLoading(false)
          }
        }}
      >
        <label className="flex w-full flex-1 flex-col">
          <p className="pb-3 text-sm font-medium leading-normal text-gray-200">邮箱/用户名</p>
          <input
            className="form-input h-14 w-full min-w-0 flex-1 resize-none overflow-hidden rounded-full border-none bg-black/25 px-6 text-base font-normal leading-normal text-white placeholder:text-gray-500 shadow-inner shadow-black/20 transition-all focus:outline-0 focus:ring-2 focus:ring-primary/50"
            placeholder="输入您的邮箱或用户名"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />
        </label>

        <label className="flex w-full flex-1 flex-col">
          <p className="pb-3 text-sm font-medium leading-normal text-gray-200">密码</p>
          <div className="relative flex w-full flex-1 items-center">
            <input
              className="form-input h-14 w-full min-w-0 flex-1 resize-none overflow-hidden rounded-full border-none bg-black/25 px-6 pr-14 text-base font-normal leading-normal text-white placeholder:text-gray-500 shadow-inner shadow-black/20 transition-all focus:outline-0 focus:ring-2 focus:ring-primary/50"
              placeholder="输入您的密码"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
            <button
              type="button"
              className="absolute right-0 flex items-center pr-5 text-gray-300/80 hover:text-gray-200"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? '隐藏密码' : '显示密码'}
            >
              <span className="material-symbols-outlined text-[22px]">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </label>

        {error ? <div className="rounded-lg bg-red-500/10 p-3 text-sm text-red-200">{error}</div> : null}

        <button
          className="mt-6 flex h-14 w-full items-center justify-center rounded-full bg-primary text-base font-bold text-white shadow-[0_18px_45px_-18px_rgba(151,25,240,1)] transition-all duration-300 hover:bg-primary/90 disabled:opacity-60"
          disabled={loading}
        >
          {loading ? '注册中…' : '注册'}
        </button>
      </form>
    </AuthLayout>
  )
}


