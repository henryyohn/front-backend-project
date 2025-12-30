import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../state/auth'

export function OAuthCallbackPage() {
  const [sp] = useSearchParams()
  const nav = useNavigate()
  const { setTokenFromOAuth } = useAuth()
  const [msg, setMsg] = useState('处理中…')

  useEffect(() => {
    const token = sp.get('token')
    if (!token) {
      setMsg('缺少 token')
      return
    }
    setMsg('登录中…')
    setTokenFromOAuth(token)
      .then(() => nav('/wishes', { replace: true }))
      .catch((e) => setMsg(`登录失败：${String(e instanceof Error ? e.message : e)}`))
  }, [sp, nav, setTokenFromOAuth])

  return <div className="text-sm text-zinc-600">{msg}</div>
}


