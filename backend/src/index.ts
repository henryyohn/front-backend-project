import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'

const app = new Hono()

// 允许前端跨域访问（开发期：放开所有 origin；如需更严格可改为 http://localhost:5173）
app.use(
  '/api/*',
  cors({
    origin: (origin) => origin || '*',
  })
)

app.get('/api/hello', (c) => {
  return c.json({
    message: 'Hello from Hono!',
    time: new Date().toISOString(),
  })
})

app.get('/', (c) => c.text('Hono backend is running. Try GET /api/hello'))

const port = Number(process.env.PORT ?? 8787)
console.log(`Backend listening on http://localhost:${port}`)

serve({
  fetch: app.fetch,
  port,
})


