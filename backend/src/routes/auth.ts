import { Hono } from 'hono'
import { z } from 'zod'
import type { Env } from '../types'
import { jsonErr, jsonOk } from '../lib/http'
import { loginWithPassword, registerWithPassword } from '../services/authService'
import { requireAuth } from '../middleware/auth'
import { makeOAuthState, upsertUserByOAuth, issueLoginRedirect, verifyOAuthState } from '../services/oauthService'

export const authRoutes = new Hono<{ Bindings: Env }>()

authRoutes.post('/register', async (c) => {
  const body = await c.req.json().catch(() => null)
  const schema = z.object({
    username: z.string().min(3).max(32),
    password: z.string().min(6).max(128),
  })
  const parsed = schema.safeParse(body)
  if (!parsed.success) return c.json(jsonErr('参数错误'), 400)

  const r = await registerWithPassword(c.env, parsed.data.username, parsed.data.password)
  if (!r.ok) return c.json(jsonErr(r.message, r.code), 400)
  return c.json(jsonOk(r), 200)
})

authRoutes.post('/login', async (c) => {
  const body = await c.req.json().catch(() => null)
  const schema = z.object({
    username: z.string().min(3).max(32),
    password: z.string().min(6).max(128),
  })
  const parsed = schema.safeParse(body)
  if (!parsed.success) return c.json(jsonErr('参数错误'), 400)

  const r = await loginWithPassword(c.env, parsed.data.username, parsed.data.password)
  if (!r.ok) return c.json(jsonErr(r.message, r.code), 400)
  return c.json(jsonOk(r), 200)
})

authRoutes.get('/me', requireAuth, async (c) => {
  const user = c.get('user')
  return c.json(jsonOk({ user }), 200)
})

authRoutes.get('/oauth/google/start', async (c) => {
  if (!c.env.GOOGLE_CLIENT_ID) return c.json(jsonErr('未配置 Google OAuth'), 500)
  const state = await makeOAuthState(c.env, 'google')
  const origin = new URL(c.req.url).origin
  const redirectUri = `${origin}/api/auth/oauth/google/callback`
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  url.searchParams.set('client_id', c.env.GOOGLE_CLIENT_ID)
  url.searchParams.set('redirect_uri', redirectUri)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('scope', 'openid email profile')
  url.searchParams.set('state', state)
  return c.redirect(url.toString(), 302)
})

authRoutes.get('/oauth/google/callback', async (c) => {
  const code = c.req.query('code')
  const state = c.req.query('state')
  if (!code || !state) return c.json(jsonErr('缺少 code/state'), 400)
  if (!c.env.GOOGLE_CLIENT_ID || !c.env.GOOGLE_CLIENT_SECRET) return c.json(jsonErr('未配置 Google OAuth'), 500)
  if (!(await verifyOAuthState(c.env, 'google', state))) return c.json(jsonErr('state 无效或已过期'), 400)

  const origin = new URL(c.req.url).origin
  const redirectUri = `${origin}/api/auth/oauth/google/callback`

  const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: c.env.GOOGLE_CLIENT_ID,
      client_secret: c.env.GOOGLE_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
    }).toString(),
  })
  if (!tokenResp.ok) return c.json(jsonErr('Google 换取 token 失败'), 502)
  const tokenJson = (await tokenResp.json()) as { access_token?: string }
  if (!tokenJson.access_token) return c.json(jsonErr('Google access_token 缺失'), 502)

  const userinfoResp = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { authorization: `Bearer ${tokenJson.access_token}` },
  })
  if (!userinfoResp.ok) return c.json(jsonErr('Google 获取用户信息失败'), 502)
  const ui = (await userinfoResp.json()) as { sub?: string; email?: string; name?: string }
  if (!ui.sub) return c.json(jsonErr('Google 用户信息缺少 sub'), 502)

  const user = await upsertUserByOAuth(c.env, 'google', ui.sub, ui.email || ui.name || `google_${ui.sub}`)
  const redirectTo = await issueLoginRedirect(c.env, user, 'google')
  return c.redirect(redirectTo, 302)
})

authRoutes.get('/oauth/wechat/start', async (c) => {
  if (!c.env.WECHAT_APP_ID) return c.json(jsonErr('未配置微信 OAuth'), 500)
  const state = await makeOAuthState(c.env, 'wechat')
  const origin = new URL(c.req.url).origin
  const redirectUri = encodeURIComponent(`${origin}/api/auth/oauth/wechat/callback`)
  const url = `https://open.weixin.qq.com/connect/qrconnect?appid=${encodeURIComponent(
    c.env.WECHAT_APP_ID
  )}&redirect_uri=${redirectUri}&response_type=code&scope=snsapi_login&state=${encodeURIComponent(state)}#wechat_redirect`
  return c.redirect(url, 302)
})

authRoutes.get('/oauth/wechat/callback', async (c) => {
  const code = c.req.query('code')
  const state = c.req.query('state')
  if (!code || !state) return c.json(jsonErr('缺少 code/state'), 400)
  if (!c.env.WECHAT_APP_ID || !c.env.WECHAT_APP_SECRET) return c.json(jsonErr('未配置微信 OAuth'), 500)
  if (!(await verifyOAuthState(c.env, 'wechat', state))) return c.json(jsonErr('state 无效或已过期'), 400)

  const tokenUrl = new URL('https://api.weixin.qq.com/sns/oauth2/access_token')
  tokenUrl.searchParams.set('appid', c.env.WECHAT_APP_ID)
  tokenUrl.searchParams.set('secret', c.env.WECHAT_APP_SECRET)
  tokenUrl.searchParams.set('code', code)
  tokenUrl.searchParams.set('grant_type', 'authorization_code')

  const tokenResp = await fetch(tokenUrl.toString())
  if (!tokenResp.ok) return c.json(jsonErr('微信换取 token 失败'), 502)
  const tokenJson = (await tokenResp.json()) as { access_token?: string; openid?: string }
  if (!tokenJson.access_token || !tokenJson.openid) return c.json(jsonErr('微信 token/openid 缺失'), 502)

  const uiUrl = new URL('https://api.weixin.qq.com/sns/userinfo')
  uiUrl.searchParams.set('access_token', tokenJson.access_token)
  uiUrl.searchParams.set('openid', tokenJson.openid)
  const uiResp = await fetch(uiUrl.toString())
  if (!uiResp.ok) return c.json(jsonErr('微信获取用户信息失败'), 502)
  const ui = (await uiResp.json()) as { openid?: string; nickname?: string }
  if (!ui.openid) return c.json(jsonErr('微信用户信息缺少 openid'), 502)

  const user = await upsertUserByOAuth(c.env, 'wechat', ui.openid, ui.nickname || `wechat_${ui.openid}`)
  const redirectTo = await issueLoginRedirect(c.env, user, 'wechat')
  return c.redirect(redirectTo, 302)
})

