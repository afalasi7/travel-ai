import type { NextFunction, Request, Response } from 'express'

import { supabaseAdmin } from './supabase-admin.js'

export async function requireUser(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization

  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing bearer token' })
  }

  const token = authHeader.replace('Bearer ', '')
  const { data, error } = await supabaseAdmin.auth.getUser(token)

  if (error || !data.user) {
    return res.status(401).json({ error: 'Invalid session' })
  }

  ;(req as Request & { accessToken?: string; userId?: string }).accessToken = token
  ;(req as Request & { accessToken?: string; userId?: string }).userId = data.user.id
  next()
}
