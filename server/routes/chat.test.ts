import express from 'express'
import { afterEach, describe, expect, it } from 'vitest'

const TEST_TRIP_ID = '11111111-1111-4111-8111-111111111111'

describe('chatRouter', () => {
  let activeServer: ReturnType<typeof createServer> | null = null

  afterEach(async () => {
    await activeServer?.close()
    activeServer = null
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
