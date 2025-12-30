import { Hono } from 'hono'
import type { Env } from '../types'
import { jsonErr, jsonOk } from '../lib/http'
import { requireAuth } from '../middleware/auth'

export const uploadRoutes = new Hono<{ Bindings: Env }>()

uploadRoutes.post('/', async (c) => {
  await requireAuth(c as never, async () => {})
  const user = c.get('user')

  const form = await c.req.formData().catch(() => null)
  if (!form) return c.json(jsonErr('请使用 multipart/form-data 上传'), 400)

  const file = form.get('file')
  if (!(file instanceof File)) return c.json(jsonErr('缺少 file 字段'), 400)
  if (file.size > 5 * 1024 * 1024) return c.json(jsonErr('文件过大（最大 5MB）'), 400)

  const ext = (() => {
    const name = file.name || 'upload'
    const idx = name.lastIndexOf('.')
    return idx >= 0 ? name.slice(idx).toLowerCase() : ''
  })()

  const key = `${user.id}/${crypto.randomUUID()}${ext}`
  const bytes = await file.arrayBuffer()
  await c.env.BUCKET.put(key, bytes, {
    httpMetadata: {
      contentType: file.type || 'application/octet-stream',
    },
  })

  return c.json(jsonOk({ key, url: `/api/upload/images/${encodeURIComponent(key)}` }), 200)
})

// 通过 Worker 代理读取 R2 对象，避免开启公共桶
uploadRoutes.get('/images/*', async (c) => {
  const prefix = '/api/upload/images/'
  const raw = c.req.path.startsWith(prefix) ? c.req.path.slice(prefix.length) : c.req.path.replace(/^\/images\//, '')
  const key = (() => {
    try {
      return decodeURIComponent(raw)
    } catch {
      return raw
    }
  })()
  const obj = await c.env.BUCKET.get(key)
  if (!obj) return c.json(jsonErr('未找到', 'NOT_FOUND'), 404)
  const headers = new Headers()
  obj.writeHttpMetadata(headers)
  headers.set('etag', obj.httpEtag)
  return new Response(obj.body, { headers })
})


