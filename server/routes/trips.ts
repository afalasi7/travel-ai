import { Router } from 'express'
import { z } from 'zod'

import { requireUser } from '../lib/require-user.js'
import {
  createTripForUser,
  getTripWorkspaceForUser,
  listTripsForUser,
} from '../lib/trip-repository.js'

const createTripSchema = z.object({
  title: z.string().trim().min(1),
  destinationSummary: z.string().trim().min(1),
})
const tripParamsSchema = z.object({
  tripId: z.string().uuid(),
})

type AuthenticatedRequest = {
  accessToken: string
  userId: string
}

export const tripsRouter = Router()

tripsRouter.use(requireUser)

tripsRouter.get('/', async (req, res, next) => {
  try {
    const request = req as typeof req & AuthenticatedRequest
    const trips = await listTripsForUser(request.accessToken, request.userId)
    res.json(trips)
  } catch (error) {
    next(error)
  }
})

tripsRouter.get('/:tripId', async (req, res, next) => {
  try {
    const request = req as typeof req & AuthenticatedRequest
    const { tripId } = tripParamsSchema.parse(req.params)
    const workspace = await getTripWorkspaceForUser(
      request.accessToken,
      request.userId,
      tripId,
    )

    if (!workspace) {
      res.status(404).json({
        error: 'Trip not found.',
      })
      return
    }

    res.json(workspace)
  } catch (error) {
    next(error)
  }
})

tripsRouter.post('/', async (req, res, next) => {
  try {
    const request = req as typeof req & AuthenticatedRequest
    const input = createTripSchema.parse(req.body)
    const trip = await createTripForUser(
      request.accessToken,
      request.userId,
      input,
    )

    res.status(201).json(trip)
  } catch (error) {
    next(error)
  }
})
