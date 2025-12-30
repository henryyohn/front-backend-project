export type ApiOk<T> = { ok: true; data: T }
export type ApiErr = { ok: false; error: { code: string; message: string } }
export type ApiResp<T> = ApiOk<T> | ApiErr

const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || ''

function url(path: string) {
  if (API_BASE && /^https?:\/\//.test(API_BASE)) return `${API_BASE}${path}`
  return path
}

function getToken() {
  return localStorage.getItem('token')
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers)
  headers.set('accept', 'application/json')

  const token = getToken()
  if (token) headers.set('authorization', `Bearer ${token}`)

  const res = await fetch(url(path), { ...init, headers })
  const json = (await res.json().catch(() => null)) as ApiResp<T> | null
  if (!json) throw new Error(`请求失败：${res.status}`)
  if (!json.ok) throw new Error(json.error.message)
  return json.data
}

export const api = {
  auth: {
    register: (username: string, password: string) =>
      request<{ ok: true; token: string; user: { id: string; username: string } }>('/api/auth/register', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ username, password }),
      }),
    login: (username: string, password: string) =>
      request<{ ok: true; token: string; user: { id: string; username: string } }>('/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ username, password }),
      }),
    me: () => request<{ user: { id: string; username: string } }>('/api/auth/me'),
    googleStartUrl: () => url('/api/auth/oauth/google/start'),
    wechatStartUrl: () => url('/api/auth/oauth/wechat/start'),
  },
  wishes: {
    list: () =>
      request<{
        list: { id: string; title: string; description: string; imageUrl: string | null; createdAt: string; updatedAt: string }[]
      }>('/api/wishes'),
    detail: (id: string) =>
      request<{ wish: { id: string; title: string; description: string; imageUrl: string | null; createdAt: string; updatedAt: string } }>(
        `/api/wishes/${encodeURIComponent(id)}`
      ),
    create: (args: { title: string; description: string; imageKey?: string | null }) =>
      request<{ wish: any }>('/api/wishes', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(args),
      }),
    update: (id: string, args: { title?: string; description?: string; imageKey?: string | null }) =>
      request<{ wish: any }>(`/api/wishes/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(args),
      }),
  },
  upload: {
    image: async (file: File) => {
      const form = new FormData()
      form.append('file', file)
      return await request<{ key: string; url: string }>('/api/upload', { method: 'POST', body: form })
    },
  },
}


