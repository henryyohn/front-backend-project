import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../lib/api'

export function WishDetailPage() {
  const { id } = useParams()
  const [wish, setWish] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setError(null)
    api.wishes
      .detail(id)
      .then((r) => setWish(r.wish))
      .catch((e) => setError(String(e instanceof Error ? e.message : e)))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="text-sm text-zinc-500">加载中…</div>
  if (error) return <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
  if (!wish) return <div className="text-sm text-zinc-500">未找到</div>

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{wish.title}</h1>
        <Link className="rounded-md border px-3 py-2 text-sm hover:bg-zinc-50" to={`/wishes/${wish.id}/edit`}>
          编辑
        </Link>
      </div>

      {wish.imageUrl ? <img src={wish.imageUrl} className="max-h-80 w-full rounded-xl object-cover" alt={wish.title} /> : null}

      <div className="rounded-xl border bg-white p-4">
        <div className="whitespace-pre-wrap text-sm text-zinc-700">{wish.description || '（无描述）'}</div>
        <div className="mt-3 text-xs text-zinc-400">
          创建：{new Date(wish.createdAt).toLocaleString()} ｜ 更新：{new Date(wish.updatedAt).toLocaleString()}
        </div>
      </div>
    </div>
  )
}


