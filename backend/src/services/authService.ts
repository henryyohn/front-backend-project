import type { Env } from '../types'
import { hashPassword, verifyPassword } from '../lib/password'
import { jwtSignHS256 } from '../lib/jwt'
import { createUserWithPassword, findUserByUsername } from '../repos/userRepo'

export async function registerWithPassword(env: Env, username: string, password: string) {
  const existing = await findUserByUsername(env, username)
  if (existing) {
    return { ok: false as const, code: 'USERNAME_TAKEN', message: '用户名已存在' }
  }

  const { saltB64, hashB64 } = await hashPassword(password)
  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  await createUserWithPassword(env, { id, username, saltB64, hashB64, createdAt: now })

  const token = await issueToken(env, { id, username })
  return { ok: true as const, token, user: { id, username } }
}

export async function loginWithPassword(env: Env, username: string, password: string) {
  const user = await findUserByUsername(env, username)
  if (!user || !user.password_salt || !user.password_hash) {
    return { ok: false as const, code: 'INVALID_CREDENTIALS', message: '用户名或密码错误' }
  }

  const ok = await verifyPassword(password, user.password_salt, user.password_hash)
  if (!ok) return { ok: false as const, code: 'INVALID_CREDENTIALS', message: '用户名或密码错误' }

  const token = await issueToken(env, { id: user.id, username: user.username })
  return { ok: true as const, token, user: { id: user.id, username: user.username } }
}

async function issueToken(env: Env, user: { id: string; username: string }) {
  const now = Math.floor(Date.now() / 1000)
  const exp = now + 60 * 60 * 24 * 7 // 7 天
  return await jwtSignHS256(env.JWT_SECRET, { sub: user.id, username: user.username, iat: now, exp })
}


