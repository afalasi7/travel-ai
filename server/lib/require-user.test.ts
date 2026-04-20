import { beforeEach, describe, expect, it, vi } from 'vitest'

function setupEnv() {
  vi.stubEnv('SUPABASE_URL', 'https://example.supabase.co')
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-role-key')
  vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY', 'publishable-key')
}

beforeEach(() => {
  vi.resetModules()
  vi.unstubAllEnvs()
  vi.clearAllMocks()
})

describe('requireUser', () => {
  it('returns 401 and does not call next when the bearer token is missing', async () => {
    setupEnv()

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

  it('returns 401 when the bearer token is invalid', async () => {
    setupEnv()

    const getUser = vi.fn().mockResolvedValue({
      data: { user: null },
      error: new Error('invalid token'),
    })

    vi.doMock('./supabase-admin.js', () => ({
      supabaseAdmin: {
        auth: { getUser },
      },
    }))

    const json = vi.fn()
    const res = {
      status: vi.fn().mockReturnThis(),
      json,
    }
    const next = vi.fn()
    const req = {
      headers: {
        authorization: 'Bearer bad-token',
      },
    }

    const { requireUser } = await import('./require-user.js')

    await requireUser(req as any, res as any, next)

    expect(getUser).toHaveBeenCalledWith('bad-token')
    expect(res.status).toHaveBeenCalledWith(401)
    expect(json).toHaveBeenCalledWith({ error: 'Invalid session' })
    expect(next).not.toHaveBeenCalled()
  })

  it('calls next and attaches user identity when the token is valid', async () => {
    setupEnv()

    const getUser = vi.fn().mockResolvedValue({
      data: { user: { id: 'user-123' } },
      error: null,
    })

    vi.doMock('./supabase-admin.js', () => ({
      supabaseAdmin: {
        auth: { getUser },
      },
    }))

    const json = vi.fn()
    const res = {
      status: vi.fn().mockReturnThis(),
      json,
    }
    const next = vi.fn()
    const req = {
      headers: {
        authorization: 'Bearer good-token',
      },
    }

    const { requireUser } = await import('./require-user.js')

    await requireUser(req as any, res as any, next)

    expect(getUser).toHaveBeenCalledWith('good-token')
    expect((req as any).userId).toBe('user-123')
    expect((req as any).accessToken).toBe('good-token')
    expect(next).toHaveBeenCalledTimes(1)
    expect(res.status).not.toHaveBeenCalled()
    expect(json).not.toHaveBeenCalled()
  })
})
