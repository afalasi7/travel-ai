import { z } from 'zod'

import { itineraryPatchSchema, itinerarySchema } from './itinerary-schema.js'

export const chatRequestSchema = z.object({
  tripId: z.string().uuid(),
  userMessage: z.string().min(1),
  itinerary: itinerarySchema.optional(),
})

export const chatResponseSchema = z.object({
  assistantMessage: z.string().min(1),
  itineraryPatch: itineraryPatchSchema.optional(),
})
