import { base64urlDecodeToBytes, base64urlEncode } from './base64url'

type JwtHeader = {
  alg: 'HS256'
  typ: 'JWT'
}

export type JwtPayload = {
  sub: string
  username: string
  iat: number
  exp: number
}

const te = new TextEncoder()
const td = new TextDecoder()

async function hmacSign(secret: string, data: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    'raw',
    te.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, te.encode(data))
  return new Uint8Array(sig)
}

async function hmacVerify(secret: string, data: string, sig: Uint8Array): Promise<boolean> {
  const key = await crypto.subtle.importKey(
    'raw',
    te.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify']
  )
  return await crypto.subtle.verify('HMAC', key, sig, te.encode(data))
}

export async function jwtSignHS256<T extends Record<string, unknown>>(secret: string, payload: T): Promise<string> {
  const header: JwtHeader = { alg: 'HS256', typ: 'JWT' }
  const headerPart = base64urlEncode(te.encode(JSON.stringify(header)))
  const payloadPart = base64urlEncode(te.encode(JSON.stringify(payload)))
  const signingInput = `${headerPart}.${payloadPart}`
  const signature = await hmacSign(secret, signingInput)
  const sigPart = base64urlEncode(signature)
  return `${signingInput}.${sigPart}`
}

export async function jwtVerifyHS256<T extends Record<string, unknown>>(secret: string, token: string): Promise<T | null> {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const [h, p, s] = parts as [string, string, string]
  const signingInput = `${h}.${p}`
  const sig = base64urlDecodeToBytes(s)
  const ok = await hmacVerify(secret, signingInput, sig)
  if (!ok) return null

  const payloadJson = td.decode(base64urlDecodeToBytes(p))
  const payload = JSON.parse(payloadJson) as T
  const exp = (payload as Record<string, unknown>)['exp']
  if (typeof exp === 'number' && Date.now() / 1000 > exp) return null
  return payload
}


