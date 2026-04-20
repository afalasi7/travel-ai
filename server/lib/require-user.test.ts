import { describe, expect, it, vi } from 'vitest'

describe('requireUser', () => {
  it('returns 401 and does not call next when the bearer token is missing', async () => {
    vi.stubEnv('SUPABASE_URL', 'https://example.supabase.co')
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-role-key')

    const json = vi.fn()
    const res = {
      status: vi.fn().mockReturnThis(),
      json,
    }
    const next = vi.fn()

    const req = {
      headers: {},
    }

    const { requireUser } = await import('./require-user.js')

    await requireUser(req as any, res as any, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(json).toHaveBeenCalledWith({ error: 'Missing bearer token' })
    expect(next).not.toHaveBeenCalled()
  })
})
