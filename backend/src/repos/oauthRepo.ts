import type { Env } from '../types'
import type { UserRow } from './userRepo'

export type OAuthAccountRow = {
  id: string
  user_id: string
  provider: string
  provider_user_id: string
  created_at: string
}

export async function findUserByOAuth(env: Env, provider: string, providerUserId: string): Promise<UserRow | null> {
  const r = await env.DB.prepare(
    `SELECT u.id, u.username, u.password_salt, u.password_hash, u.created_at
     FROM oauth_accounts oa
     JOIN users u ON u.id = oa.user_id
     WHERE oa.provider = ? AND oa.provider_user_id = ?
     LIMIT 1`
  )
    .bind(provider, providerUserId)
    .first<UserRow>()
  return r ?? null
}

export async function createUserWithoutPassword(env: Env, args: { id: string; username: string; createdAt: string }) {
  await env.DB.prepare('INSERT INTO users (id, username, password_salt, password_hash, created_at) VALUES (?, ?, NULL, NULL, ?)')
    .bind(args.id, args.username, args.createdAt)
    .run()
}

export async function linkOAuthAccount(
  env: Env,
  args: { id: string; userId: string; provider: string; providerUserId: string; createdAt: string }
) {
  await env.DB.prepare(
    'INSERT INTO oauth_accounts (id, user_id, provider, provider_user_id, created_at) VALUES (?, ?, ?, ?, ?)'
  )
    .bind(args.id, args.userId, args.provider, args.providerUserId, args.createdAt)
    .run()
}


