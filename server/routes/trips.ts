import { Router } from 'express'
import { z } from 'zod'

import { requireUser } from '../lib/require-user.js'
import {
  createTripForUser,
  listTripsForUser,
} from '../lib/trip-repository.js'

const createTripSchema = z.object({
  title: z.string().trim().min(1),
  destinationSummary: z.string().trim().min(1),
})

type AuthenticatedRequest = {
  userId: string
}

export const tripsRouter = Router()

tripsRouter.use(requireUser)

tripsRouter.get('/', async (req, res, next) => {
  try {
    const trips = await listTripsForUser((req as typeof req & AuthenticatedRequest).userId)
    res.json(trips)
  } catch (error) {
    next(error)
  }
})

tripsRouter.post('/', async (req, res, next) => {
  try {
    const input = createTripSchema.parse(req.body)
    const trip = await createTripForUser(
      (req as typeof req & AuthenticatedRequest).userId,
      input,
    )

    res.status(201).json(trip)
  } catch (error) {
    next(error)
  }
})
