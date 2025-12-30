import type { Context, Next } from 'hono'
import type { Env, AuthedUser } from '../types'
import { jwtVerifyHS256 } from '../lib/jwt'

export type AuthedEnv = { Bindings: Env; Variables: { user: AuthedUser } }

export async function requireAuth(c: Context<AuthedEnv>, next: Next) {
  const auth = c.req.header('authorization') || ''
  const token = auth.startsWith('Bearer ') ? auth.slice('Bearer '.length) : null
  if (!token) return c.json({ ok: false, error: { code: 'UNAUTHORIZED', message: '缺少 Bearer token' } }, 401)

  const payload = await jwtVerifyHS256(c.env.JWT_SECRET, token)
  if (!payload) return c.json({ ok: false, error: { code: 'UNAUTHORIZED', message: 'token 无效或已过期' } }, 401)

  c.set('user', { id: payload.sub, username: payload.username })
  await next()
}


