import express from 'express'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { applyItineraryPatch } from '../../shared/apply-itinerary-patch.js'
import type { Itinerary } from '../../shared/itinerary-schema.js'

const TEST_TRIP_ID = '11111111-1111-4111-8111-111111111111'
const TEST_ITINERARY: Itinerary = {
  title: 'Japan Summer Escape',
  summary: 'A practical first draft.',
  cities: [
    {
      id: 'tokyo',
      name: 'Tokyo',
      startDate: '2026-07-02',
      endDate: '2026-07-05',
      days: [
        {
          id: 'day-1',
          date: '2026-07-02',
          items: [{ type: 'activity', title: 'Shibuya walk' }],
        },
      ],
    },
  ],
}

describe('chatRouter', () => {
  let activeServer: ReturnType<typeof createServer> | null = null

  afterEach(async () => {
    await activeServer?.close()
    activeServer = null
    vi.resetModules()
    vi.clearAllMocks()
    vi.restoreAllMocks()
  })

  it('returns 401 when auth is missing', async () => {
    const { chatRouter } = await import('./chat.js')

    const app = express()
    app.use(express.json())
    app.use('/chat', chatRouter)

    activeServer = createServer(app)

    const response = await fetch(`${activeServer.url}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tripId: TEST_TRIP_ID,
        userMessage: 'Plan a trip to Japan.',
      }),
    })

    expect(response.status).toBe(401)
    await expect(response.json()).resolves.toEqual({
      error: 'Missing bearer token',
    })
  })

  it('returns the validated assistant payload on a successful chat request', async () => {
    const sendChatCompletion = vi.fn().mockResolvedValue(
      JSON.stringify({
        assistantMessage: 'Tokyo looks good. I moved your first evening into a lighter arrival plan.',
        itineraryPatch: {
          summary: 'Keep Tokyo relaxed on arrival day.',
          cityUpdates: [
            {
              cityId: 'tokyo',
              dayUpdates: [
                {
                  dayId: 'day-1',
                  items: [{ type: 'note', title: 'Easy arrival dinner near the hotel' }],
                },
              ],
            },
          ],
        },
      }),
    )
    const getTripWorkspaceForUser = vi.fn().mockResolvedValue({
      trip: {
        id: TEST_TRIP_ID,
        title: 'Japan Summer Escape',
        destination_summary: 'Tokyo and Kyoto',
        starts_on: '2026-07-02',
        ends_on: '2026-07-08',
        updated_at: '2026-04-20T12:00:00.000Z',
        itinerary: TEST_ITINERARY,
      },
      chatMessages: [
        {
          id: 'chat-previous-user',
          role: 'user',
          content: 'Keep the first night easy.',
          created_at: '2026-04-20T12:05:00.000Z',
        },
        {
          id: 'chat-previous-assistant',
          role: 'assistant',
          content: 'I can keep the arrival light.',
          created_at: '2026-04-20T12:06:00.000Z',
        },
      ],
    })
    const saveChatMessagesForTrip = vi.fn().mockResolvedValue(undefined)
    const updateTripItineraryForUser = vi.fn().mockResolvedValue(undefined)

    vi.doMock('../lib/require-user.js', () => ({
      requireUser: (req: express.Request, _res: express.Response, next: express.NextFunction) => {
        ;(req as express.Request & { accessToken?: string; userId?: string }).accessToken =
          'access-token-123'
        ;(req as express.Request & { accessToken?: string; userId?: string }).userId = 'user-123'
        next()
      },
    }))
    vi.doMock('../lib/openrouter.js', () => ({
      sendChatCompletion,
    }))
    vi.doMock('../lib/trip-repository.js', () => ({
      getTripWorkspaceForUser,
      saveChatMessagesForTrip,
      updateTripItineraryForUser,
    }))

    const { chatRouter } = await import('./chat.js')

    const app = express()
    app.use(express.json())
    app.use('/chat', chatRouter)
    app.use(createErrorHandler())

    activeServer = createServer(app)

    const response = await fetch(`${activeServer.url}/chat`, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer access-token-123',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tripId: TEST_TRIP_ID,
        userMessage: 'Can you make arrival day easier?',
        itinerary: TEST_ITINERARY,
      }),
    })

    expect(sendChatCompletion).toHaveBeenCalledWith([
      {
        role: 'system',
        content: expect.stringContaining('travel itinerary planner'),
      },
      {
        role: 'user',
        content: 'Keep the first night easy.',
      },
      {
        role: 'assistant',
        content: 'I can keep the arrival light.',
      },
      {
        role: 'user',
        content: `Current itinerary context: ${JSON.stringify(TEST_ITINERARY)}`,
      },
      {
        role: 'user',
        content: 'Can you make arrival day easier?',
      },
    ])
    expect(saveChatMessagesForTrip).toHaveBeenCalledWith('access-token-123', TEST_TRIP_ID, [
      {
        role: 'user',
        content: 'Can you make arrival day easier?',
      },
      {
        role: 'assistant',
        content:
          'Tokyo looks good. I moved your first evening into a lighter arrival plan.',
      },
    ])
    expect(updateTripItineraryForUser).toHaveBeenCalledWith(
      'access-token-123',
      'user-123',
      TEST_TRIP_ID,
      applyItineraryPatch(TEST_ITINERARY, {
        summary: 'Keep Tokyo relaxed on arrival day.',
        cityUpdates: [
          {
            cityId: 'tokyo',
            dayUpdates: [
              {
                dayId: 'day-1',
                items: [{ type: 'note', title: 'Easy arrival dinner near the hotel' }],
              },
            ],
          },
        ],
      }),
    )
    expect(response.status).toBe(200)
    await expect(response.json()).resolves.toEqual({
      assistantMessage:
        'Tokyo looks good. I moved your first evening into a lighter arrival plan.',
      itineraryPatch: {
        summary: 'Keep Tokyo relaxed on arrival day.',
        cityUpdates: [
          {
            cityId: 'tokyo',
            dayUpdates: [
              {
                dayId: 'day-1',
                items: [{ type: 'note', title: 'Easy arrival dinner near the hotel' }],
              },
            ],
          },
        ],
      },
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
