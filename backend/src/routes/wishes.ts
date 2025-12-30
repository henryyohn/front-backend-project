import { Hono } from 'hono'
import { z } from 'zod'
import type { Env } from '../types'
import { jsonErr, jsonOk } from '../lib/http'
import { requireAuth } from '../middleware/auth'
import * as wishService from '../services/wishService'

export const wishRoutes = new Hono<{ Bindings: Env }>()

wishRoutes.use('*', requireAuth)

wishRoutes.get('/', async (c) => {
  const user = c.get('user')
  const list = await wishService.list(c.env, user.id)
  return c.json(jsonOk({ list }), 200)
})

wishRoutes.post('/', async (c) => {
  const user = c.get('user')
  const body = await c.req.json().catch(() => null)
  const schema = z.object({
    title: z.string().min(1).max(100),
    description: z.string().max(2000).optional().default(''),
    imageKey: z.string().max(1024).nullable().optional(),
  })
  const parsed = schema.safeParse(body)
  if (!parsed.success) return c.json(jsonErr('参数错误'), 400)

  const created = await wishService.create(c.env, user.id, {
    title: parsed.data.title,
    description: parsed.data.description,
    imageKey: parsed.data.imageKey,
  })
  return c.json(jsonOk({ wish: created }), 200)
})

wishRoutes.get('/:id', async (c) => {
  const user = c.get('user')
  const id = c.req.param('id')
  const wish = await wishService.detail(c.env, user.id, id)
  if (!wish) return c.json(jsonErr('未找到', 'NOT_FOUND'), 404)
  return c.json(jsonOk({ wish }), 200)
})

wishRoutes.patch('/:id', async (c) => {
  const user = c.get('user')
  const id = c.req.param('id')
  const body = await c.req.json().catch(() => null)
  const schema = z.object({
    title: z.string().min(1).max(100).optional(),
    description: z.string().max(2000).optional(),
    imageKey: z.string().max(1024).nullable().optional(),
  })
  const parsed = schema.safeParse(body)
  if (!parsed.success) return c.json(jsonErr('参数错误'), 400)

  const wish = await wishService.update(c.env, user.id, id, parsed.data)
  if (!wish) return c.json(jsonErr('未找到', 'NOT_FOUND'), 404)
  return c.json(jsonOk({ wish }), 200)
})


