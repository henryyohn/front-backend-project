import type { Env } from '../types'
import { createWish, getWish, listWishes, updateWish } from '../repos/wishRepo'

export function imageUrlFromKey(key: string | null): string | null {
  if (!key) return null
  return `/api/upload/images/${encodeURIComponent(key)}`
}

export async function list(env: Env, userId: string) {
  const rows = await listWishes(env, userId)
  return rows.map((w) => ({
    id: w.id,
    title: w.title,
    description: w.description,
    imageUrl: imageUrlFromKey(w.image_key),
    createdAt: w.created_at,
    updatedAt: w.updated_at,
  }))
}

export async function detail(env: Env, userId: string, id: string) {
  const w = await getWish(env, userId, id)
  if (!w) return null
  return {
    id: w.id,
    title: w.title,
    description: w.description,
    imageUrl: imageUrlFromKey(w.image_key),
    createdAt: w.created_at,
    updatedAt: w.updated_at,
  }
}

export async function create(env: Env, userId: string, args: { title: string; description: string; imageKey?: string | null }) {
  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  await createWish(env, { id, userId, title: args.title, description: args.description, imageKey: args.imageKey, now })
  return await detail(env, userId, id)
}

export async function update(
  env: Env,
  userId: string,
  id: string,
  args: { title?: string; description?: string; imageKey?: string | null }
) {
  const now = new Date().toISOString()
  const updated = await updateWish(env, { userId, id, ...args, now })
  if (!updated) return null
  return {
    id: updated.id,
    title: updated.title,
    description: updated.description,
    imageUrl: imageUrlFromKey(updated.image_key),
    createdAt: updated.created_at,
    updatedAt: updated.updated_at,
  }
}


