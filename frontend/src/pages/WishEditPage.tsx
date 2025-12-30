import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../lib/api'

export function WishEditPage({ mode }: { mode: 'create' | 'edit' }) {
  const nav = useNavigate()
  const { id } = useParams()

  const canLoad = useMemo(() => mode === 'edit' && !!id, [mode, id])

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [imageKey, setImageKey] = useState<string | null>(null)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!canLoad) return
    api.wishes
      .detail(id!)
      .then((r) => {
        setTitle(r.wish.title)
        setDescription(r.wish.description)
        setImageUrl(r.wish.imageUrl)
      })
      .catch((e) => setError(String(e instanceof Error ? e.message : e)))
  }, [canLoad, id])

  async function onPickFile(file: File | null) {
    if (!file) return
    setError(null)
    try {
      const r = await api.upload.image(file)
      setImageKey(r.key)
      setImageUrl(r.url)
    } catch (e) {
      setError(String(e instanceof Error ? e.message : e))
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{mode === 'create' ? '新建愿望' : '编辑愿望'}</h1>
        {mode === 'edit' && id ? (
          <Link className="text-sm text-zinc-700 underline" to={`/wishes/${id}`}>
            返回详情
          </Link>
        ) : (
          <Link className="text-sm text-zinc-700 underline" to="/wishes">
            返回列表
          </Link>
        )}
      </div>

      <div className="mt-4 grid gap-4 rounded-xl border bg-white p-4">
        <label className="grid gap-1">
          <span className="text-sm text-zinc-700">标题</span>
          <input
            className="rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-200"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例如：去北海道看雪"
          />
        </label>

        <label className="grid gap-1">
          <span className="text-sm text-zinc-700">描述</span>
          <textarea
            className="min-h-28 rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-200"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="写下你想实现它的理由、计划、预算…"
          />
        </label>

        <div className="grid gap-2">
          <div className="text-sm text-zinc-700">图片</div>
          {imageUrl ? <img src={imageUrl} className="max-h-56 w-full rounded-lg object-cover" alt="wish" /> : null}
          <input type="file" accept="image/*" onChange={(e) => void onPickFile(e.target.files?.[0] ?? null)} />
          <div className="text-xs text-zinc-500">上传后会得到 imageKey，并在保存愿望时关联到该图片。</div>
        </div>

        {error ? <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}

        <button
          className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
          disabled={saving}
          onClick={async () => {
            setSaving(true)
            setError(null)
            try {
              if (mode === 'create') {
                const r = await api.wishes.create({ title, description, imageKey })
                nav(`/wishes/${r.wish.id}`, { replace: true })
              } else {
                const r = await api.wishes.update(id!, { title, description, imageKey })
                nav(`/wishes/${r.wish.id}`, { replace: true })
              }
            } catch (e) {
              setError(String(e instanceof Error ? e.message : e))
            } finally {
              setSaving(false)
            }
          }}
        >
          {saving ? '保存中…' : '保存'}
        </button>
      </div>
    </div>
  )
}


