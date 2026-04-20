import type { NextFunction, Request, Response } from 'express'

export async function requireUser(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization

  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing bearer token' })
  }

  const token = authHeader.replace('Bearer ', '')
  const { supabaseAdmin } = await import('./supabase-admin.js')
  const { data, error } = await supabaseAdmin.auth.getUser(token)

  if (error || !data.user) {
    return res.status(401).json({ error: 'Invalid session' })
  }

  ;(req as Request & { accessToken?: string; userId?: string }).accessToken = token
  ;(req as Request & { accessToken?: string; userId?: string }).userId = data.user.id
  next()
}
