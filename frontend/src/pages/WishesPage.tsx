import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'

type Wish = {
  id: string
  title: string
  description: string
  imageUrl: string | null
  createdAt: string
  updatedAt: string
}

export function WishesPage() {
  const [list, setList] = useState<Wish[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function refresh() {
    setLoading(true)
    setError(null)
    try {
      const r = await api.wishes.list()
      setList(r.list)
    } catch (e) {
      setError(String(e instanceof Error ? e.message : e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">我的愿望清单</h1>
        <Link className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800" to="/wishes/new">
          新建愿望
        </Link>
      </div>

      {loading ? <div className="mt-4 text-sm text-zinc-500">加载中…</div> : null}
      {error ? (
        <div className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}{' '}
          <button className="underline" onClick={() => refresh()}>
            重试
          </button>
        </div>
      ) : null}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {list.map((w) => (
          <Link key={w.id} to={`/wishes/${w.id}`} className="rounded-xl border bg-white p-4 hover:bg-zinc-50">
            <div className="flex gap-3">
              {w.imageUrl ? (
                <img src={w.imageUrl} className="h-16 w-16 rounded-md object-cover" alt={w.title} />
              ) : (
                <div className="h-16 w-16 rounded-md bg-zinc-100" />
              )}
              <div className="min-w-0">
                <div className="truncate font-medium">{w.title}</div>
                <div className="mt-1 line-clamp-2 text-sm text-zinc-600">{w.description}</div>
                <div className="mt-2 text-xs text-zinc-400">更新：{new Date(w.updatedAt).toLocaleString()}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}


