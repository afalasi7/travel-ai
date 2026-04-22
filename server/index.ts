import { config as loadEnv } from 'dotenv'
import cors from 'cors'
import express, { type NextFunction, type Request, type Response } from 'express'
import { ZodError } from 'zod'

import { chatRouter } from './routes/chat.js'
import { tripsRouter } from './routes/trips.js'

loadEnv({ path: '.env.local' })
loadEnv()

const app = express()
const port = Number(process.env.PORT ?? 8787)

app.use(cors())
app.use(express.json())
app.use('/chat', chatRouter)
app.use('/trips', tripsRouter)

app.use(
  (error: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (!error) {
      next()
      return
    }

    if (error instanceof ZodError) {
      res.status(400).json({
        error: 'Invalid request body.',
        details: error.flatten(),
      })
      return
    }

    if (isBodyParseError(error)) {
      res.status(400).json({
        error: 'Invalid JSON body.',
      })
      return
    }

    console.error(error)
    res.status(500).json({
      error: 'Internal server error.',
    })
  },
)

app.listen(port, () => {
  console.log(`Travel itinerary API listening on http://localhost:${port}`)
})

function isBodyParseError(
  error: unknown,
): error is Error & { status?: number; type?: string } {
  return (
    error instanceof Error &&
    (error as { status?: number; type?: string }).status === 400 &&
    (error as { status?: number; type?: string }).type === 'entity.parse.failed'
  )
}
