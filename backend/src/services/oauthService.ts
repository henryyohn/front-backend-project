import type { Env } from '../types'
import { findUserByOAuth, createUserWithoutPassword, linkOAuthAccount } from '../repos/oauthRepo'
import { findUserByUsername } from '../repos/userRepo'
import { jwtSignHS256, jwtVerifyHS256 } from '../lib/jwt'

export type OAuthProvider = 'google' | 'wechat'

type OAuthState = {
  typ: 'oauth_state'
  provider: OAuthProvider
  nonce: string
  iat: number
  exp: number
}

export async function makeOAuthState(env: Env, provider: OAuthProvider): Promise<string> {
  const now = Math.floor(Date.now() / 1000)
  const state: OAuthState = {
    typ: 'oauth_state',
    provider,
    nonce: crypto.randomUUID(),
    iat: now,
    exp: now + 10 * 60, // 10 分钟
  }
  return await jwtSignHS256(env.JWT_SECRET, state)
}

export async function verifyOAuthState(env: Env, provider: OAuthProvider, stateToken: string): Promise<boolean> {
  const payload = await jwtVerifyHS256<Record<string, unknown>>(env.JWT_SECRET, stateToken)
  if (!payload) return false
  if (payload['typ'] !== 'oauth_state') return false
  if (payload['provider'] !== provider) return false
  return true
}

export async function issueLoginRedirect(env: Env, user: { id: string; username: string }, provider: OAuthProvider) {
  const now = Math.floor(Date.now() / 1000)
  const token = await jwtSignHS256(env.JWT_SECRET, {
    sub: user.id,
    username: user.username,
    iat: now,
    exp: now + 60 * 60 * 24 * 7,
  })
  const url = new URL('/oauth/callback', env.FRONTEND_URL)
  url.searchParams.set('provider', provider)
  url.searchParams.set('token', token)
  return url.toString()
}

function sanitizeUsernameBase(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 24) || 'user'
}

async function ensureUniqueUsername(env: Env, base: string): Promise<string> {
  const b = sanitizeUsernameBase(base)
  let candidate = b
  for (let i = 0; i < 20; i++) {
    const exists = await findUserByUsername(env, candidate)
    if (!exists) return candidate
    candidate = `${b}_${Math.floor(Math.random() * 10_000)}`
  }
  return `${b}_${crypto.randomUUID().slice(0, 8)}`
}

export async function upsertUserByOAuth(
  env: Env,
  provider: OAuthProvider,
  providerUserId: string,
  preferredUsernameBase: string
) {
  const existing = await findUserByOAuth(env, provider, providerUserId)
  if (existing) return { id: existing.id, username: existing.username }

  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  const username = await ensureUniqueUsername(env, preferredUsernameBase)

  await createUserWithoutPassword(env, { id, username, createdAt: now })
  await linkOAuthAccount(env, {
    id: crypto.randomUUID(),
    userId: id,
    provider,
    providerUserId,
    createdAt: now,
  })

  return { id, username }
}


