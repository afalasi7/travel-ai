import express from 'express'
import { afterEach, describe, expect, it, vi } from 'vitest'

const TEST_TRIP_ID = '11111111-1111-4111-8111-111111111111'

describe('tripsRouter', () => {
  let activeServer: ReturnType<typeof createServer> | null = null

  afterEach(async () => {
    await activeServer?.close()
    activeServer = null
    vi.resetModules()
    vi.clearAllMocks()
    vi.restoreAllMocks()
  })

  it('returns the authenticated trip workspace payload for GET /:tripId', async () => {
    const getTripWorkspaceForUser = vi.fn().mockResolvedValue({
      trip: {
        id: TEST_TRIP_ID,
        title: 'Japan Summer Escape',
        destination_summary: 'Tokyo and Kyoto',
        starts_on: '2026-07-02',
        ends_on: '2026-07-08',
        updated_at: '2026-04-20T12:00:00.000Z',
        itinerary: {
          title: 'Japan Summer Escape',
          cities: [
            {
              id: 'tokyo',
              name: 'Tokyo',
              startDate: '2026-07-02',
              endDate: '2026-07-05',
              days: [],
            },
          ],
        },
      },
      chatMessages: [
        {
          id: 'chat-1',
          role: 'assistant',
          content: 'Start with Tokyo first.',
          created_at: '2026-04-20T12:10:00.000Z',
        },
      ],
    })

    vi.doMock('../lib/require-user.js', () => ({
      requireUser: (req: express.Request, _res: express.Response, next: express.NextFunction) => {
        ;(req as express.Request & { accessToken?: string; userId?: string }).accessToken =
          'access-token-123'
        ;(req as express.Request & { accessToken?: string; userId?: string }).userId = 'user-123'
        next()
      },
    }))
    vi.doMock('../lib/trip-repository.js', () => ({
      createTripForUser: vi.fn(),
      getTripWorkspaceForUser,
      listTripsForUser: vi.fn(),
    }))

    const { tripsRouter } = await import('./trips.js')

    const app = express()
    app.use(express.json())
    app.use('/trips', tripsRouter)
    app.use(createErrorHandler())

    activeServer = createServer(app)

    const response = await fetch(`${activeServer.url}/trips/${TEST_TRIP_ID}`, {
      headers: {
        Authorization: 'Bearer access-token-123',
      },
    })

    expect(response.status).toBe(200)
    await expect(response.json()).resolves.toEqual({
      trip: {
        id: TEST_TRIP_ID,
        title: 'Japan Summer Escape',
        destination_summary: 'Tokyo and Kyoto',
        starts_on: '2026-07-02',
        ends_on: '2026-07-08',
        updated_at: '2026-04-20T12:00:00.000Z',
        itinerary: {
          title: 'Japan Summer Escape',
          cities: [
            {
              id: 'tokyo',
              name: 'Tokyo',
              startDate: '2026-07-02',
              endDate: '2026-07-05',
              days: [],
            },
          ],
        },
      },
      chatMessages: [
        {
          id: 'chat-1',
          role: 'assistant',
          content: 'Start with Tokyo first.',
          created_at: '2026-04-20T12:10:00.000Z',
        },
      ],
    })
    expect(getTripWorkspaceForUser).toHaveBeenCalledWith(
      'access-token-123',
      'user-123',
      TEST_TRIP_ID,
    )
  })

  it('returns 404 when the trip does not belong to the authenticated user', async () => {
    const getTripWorkspaceForUser = vi.fn().mockResolvedValue(null)

    vi.doMock('../lib/require-user.js', () => ({
      requireUser: (req: express.Request, _res: express.Response, next: express.NextFunction) => {
        ;(req as express.Request & { accessToken?: string; userId?: string }).accessToken =
          'access-token-123'
        ;(req as express.Request & { accessToken?: string; userId?: string }).userId = 'user-123'
        next()
      },
    }))
    vi.doMock('../lib/trip-repository.js', () => ({
      createTripForUser: vi.fn(),
      getTripWorkspaceForUser,
      listTripsForUser: vi.fn(),
    }))

    const { tripsRouter } = await import('./trips.js')

    const app = express()
    app.use(express.json())
    app.use('/trips', tripsRouter)
    app.use(createErrorHandler())

    activeServer = createServer(app)

    const response = await fetch(`${activeServer.url}/trips/${TEST_TRIP_ID}`, {
      headers: {
        Authorization: 'Bearer access-token-123',
      },
    })

    expect(response.status).toBe(404)
    await expect(response.json()).resolves.toEqual({
      error: 'Trip not found.',
    })
  })
})

function createServer(app: express.Express) {
  const server = app.listen(0)

  return {
    url: `http://127.0.0.1:${getPort(server)}`,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error)
            return
          }

          resolve()
        })
      }),
  }
}

function getPort(server: ReturnType<express.Express['listen']>) {
  const address = server.address()

  if (!address || typeof address === 'string') {
    throw new Error('Expected server to bind to an ephemeral port.')
  }

  return address.port
}

function createErrorHandler() {
  return (
    error: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Unexpected test error',
    })
  }
}
