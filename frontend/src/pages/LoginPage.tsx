import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../state/auth'
import { AuthLayout } from '../components/AuthLayout'

export function LoginPage({ googleUrl, wechatUrl }: { googleUrl: string; wechatUrl: string }) {
  const { loginWithPassword } = useAuth()
  const nav = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  return (
    <AuthLayout active="login">
      <form
        className="flex flex-col gap-4 px-4 py-5"
        onSubmit={async (e) => {
          e.preventDefault()
          setError(null)
          setLoading(true)
          try {
            await loginWithPassword(username, password)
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
              autoComplete="current-password"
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

        <div className="flex justify-end pt-2">
          <button
            type="button"
            className="text-sm font-medium text-primary/90 transition-colors hover:text-primary"
            onClick={() => alert('暂未实现忘记密码（可在后续迭代补齐）')}
          >
            忘记密码?
          </button>
        </div>

        {error ? <div className="rounded-lg bg-red-500/10 p-3 text-sm text-red-200">{error}</div> : null}

        <button
          className="mt-6 flex h-14 w-full items-center justify-center rounded-full bg-primary text-base font-bold text-white shadow-[0_18px_45px_-18px_rgba(151,25,240,1)] transition-all duration-300 hover:bg-primary/90 disabled:opacity-60"
          disabled={loading}
        >
          {loading ? '登录中…' : '登录'}
        </button>
      </form>

      <div className="flex items-center gap-4 px-4 py-3">
        <hr className="flex-1 border-white/10" />
        <p className="text-xs text-gray-400">或使用社交账号登录</p>
        <hr className="flex-1 border-white/10" />
      </div>

      <div className="flex justify-center gap-4 px-4 pb-6">
        <a
          className="flex h-12 w-12 items-center justify-center rounded-full bg-black/30 transition-colors hover:bg-black/50"
          href={googleUrl}
          aria-label="Google 登录"
        >
          <img
            className="h-6 w-6"
            alt="Google logo"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCwkHhrl7KhvG1nUk-KhOKUnyhOfb9bU4U2eKlMYTFvRLH_TETtABvR1XNVR9GccGa7dQ0_kBvN7ZAtaarZleUMMrVFNvEayaWdS3dZjTGxdBeV1VPe1UES0xbRqV-KQ9LjJxJXNxzp5Kt6Rsw-hi5TlktrBgr4-KsgAEZ0M7ab-m5rT-xFDprAMqCm6-ZydAtWGxJeVopzZ0WFF8JZQta5h8zvBEEkA9YUKIzQT2N3fJrYa9dDmZLXSDND-uPqBRoH9TT29LvH-LKP"
          />
        </a>

        <button
          type="button"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-black/20 text-gray-500"
          disabled
          aria-label="Apple 登录（暂未支持）"
          title="暂未支持 Apple 登录"
        >
          <img
            className="h-6 w-6 opacity-60"
            alt="Apple logo"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBDLmmpTeeTsmPiuPQ5aaQTkWQUm2fuP7-XsrASYzURoiAp5QLWzOcsIw7N0uYSubBIyE3OxY-YYbMZ9TCwnCEC7aGvm4O9GCMiAJnnaXyCzwlqfQstxzmNEsSGGtjXyllFkbbPD41aQQ9AKfmwuSLAvWO4B32-WE10pyCSitkigReJtWzJ3tfbUVFcrL6dKuEAza_yoxcFdf3Mjjr8AKu3RpMtIhH7dULMh9LDICoHAnT-vbXhVLmQfKEue-s74My-S2oADY33meTt"
          />
        </button>

        <a
          className="flex h-12 w-12 items-center justify-center rounded-full bg-black/30 transition-colors hover:bg-black/50"
          href={wechatUrl}
          aria-label="微信登录"
        >
          <img
            className="h-6 w-6"
            alt="WeChat logo"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBiAtXmunnSsGMqZ7IyFdsThuXrb2dcp6siqy4kmuW0rnHhQ_ysEzsZ8eM1iaQffPzeSIFBWnG8O9ZUpTM_kGB0TbC4ag0V_CJaqQchjSjBER1msM8jwohBDAVn5EiJjgntLI9MXB_QH1DAr_GrveB1XSqb_RQYARl6q0W-rlM6jeEO6DHjKvN4hTl_1_LKBXQdh0wXUKBq9pdpUtq13KaOdWgcwMLhkWgMXOF9mDmXOIWjogRkY7rJxgS7xPAd_PZhSzlJdBYRwqa-"
          />
        </a>
      </div>
    </AuthLayout>
  )
}


