import type { Env } from '../types'

export type WishRow = {
  id: string
  user_id: string
  title: string
  description: string
  image_key: string | null
  created_at: string
  updated_at: string
}

export async function listWishes(env: Env, userId: string): Promise<WishRow[]> {
  const r = await env.DB.prepare(
    'SELECT id, user_id, title, description, image_key, created_at, updated_at FROM wishes WHERE user_id = ? ORDER BY updated_at DESC'
  )
    .bind(userId)
    .all<WishRow>()
  return r.results ?? []
}

export async function getWish(env: Env, userId: string, id: string): Promise<WishRow | null> {
  const r = await env.DB.prepare(
    'SELECT id, user_id, title, description, image_key, created_at, updated_at FROM wishes WHERE user_id = ? AND id = ? LIMIT 1'
  )
    .bind(userId, id)
    .first<WishRow>()
  return r ?? null
}

export async function createWish(
  env: Env,
  args: { id: string; userId: string; title: string; description: string; imageKey?: string | null; now: string }
) {
  await env.DB.prepare(
    'INSERT INTO wishes (id, user_id, title, description, image_key, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  )
    .bind(args.id, args.userId, args.title, args.description, args.imageKey ?? null, args.now, args.now)
    .run()
}

export async function updateWish(
  env: Env,
  args: { userId: string; id: string; title?: string; description?: string; imageKey?: string | null; now: string }
) {
  // 允许部分更新：如果字段未提供则保持原值
  const current = await getWish(env, args.userId, args.id)
  if (!current) return null

  const title = args.title ?? current.title
  const description = args.description ?? current.description
  const imageKey = args.imageKey === undefined ? current.image_key : args.imageKey

  await env.DB.prepare('UPDATE wishes SET title = ?, description = ?, image_key = ?, updated_at = ? WHERE user_id = ? AND id = ?')
    .bind(title, description, imageKey, args.now, args.userId, args.id)
    .run()

  return await getWish(env, args.userId, args.id)
}


