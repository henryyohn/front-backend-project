export type Env = {
  DB: D1Database
  BUCKET: R2Bucket
  JWT_SECRET: string
  FRONTEND_URL: string
  GOOGLE_CLIENT_ID: string
  GOOGLE_CLIENT_SECRET: string
  WECHAT_APP_ID: string
  WECHAT_APP_SECRET: string
}

export type AuthedUser = {
  id: string
  username: string
}


