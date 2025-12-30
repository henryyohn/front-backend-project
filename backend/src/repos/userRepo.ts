import type { Env } from '../types'

export type UserRow = {
  id: string
  username: string
  password_salt: string | null
  password_hash: string | null
  created_at: string
}

export async function findUserByUsername(env: Env, username: string): Promise<UserRow | null> {
  const r = await env.DB.prepare(
    'SELECT id, username, password_salt, password_hash, created_at FROM users WHERE username = ? LIMIT 1'
  )
    .bind(username)
    .first<UserRow>()
  return r ?? null
}

export async function findUserById(env: Env, id: string): Promise<UserRow | null> {
  const r = await env.DB.prepare(
    'SELECT id, username, password_salt, password_hash, created_at FROM users WHERE id = ? LIMIT 1'
  )
    .bind(id)
    .first<UserRow>()
  return r ?? null
}

export async function createUserWithPassword(
  env: Env,
  args: { id: string; username: string; saltB64: string; hashB64: string; createdAt: string }
) {
  await env.DB.prepare(
    'INSERT INTO users (id, username, password_salt, password_hash, created_at) VALUES (?, ?, ?, ?, ?)'
  )
    .bind(args.id, args.username, args.saltB64, args.hashB64, args.createdAt)
    .run()
}


