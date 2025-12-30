import { Hono } from 'hono'
import { cors } from 'hono/cors'
import type { Env } from './types'
import { authRoutes } from './routes/auth'
import { wishRoutes } from './routes/wishes'
import { uploadRoutes } from './routes/upload'

const app = new Hono<{ Bindings: Env }>()

app.onError((err, c) => {
  // 生产建议打点/日志平台；这里保留最小信息
  console.error(err)
  return c.json({ ok: false, error: { code: 'INTERNAL_ERROR', message: '服务器内部错误' } }, 500)
})

// 允许前端跨域访问（开发期：放开所有 origin；生产建议收紧）
app.use(
  '/api/*',
  cors({
    origin: (origin) => origin || '*',
  })
)

app.get('/api/health', (c) => c.json({ ok: true, time: new Date().toISOString() }))

app.route('/api/auth', authRoutes)
app.route('/api/wishes', wishRoutes)
app.route('/api/upload', uploadRoutes)

app.get('/', (c) => c.text('Wishlist backend is running. Try GET /api/health'))

export default app


