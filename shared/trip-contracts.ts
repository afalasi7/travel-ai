import { z } from 'zod'

import { itinerarySchema } from './itinerary-schema.js'

export const tripSummarySchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1),
  destination_summary: z.string(),
  starts_on: z.string().nullable(),
  ends_on: z.string().nullable(),
  updated_at: z.string(),
})

export const persistedChatMessageSchema = z.object({
  id: z.string(),
  role: z.enum(['user', 'assistant']),
  content: z.string().min(1),
  created_at: z.string(),
})

export const tripWorkspaceTripSchema = tripSummarySchema.extend({
  itinerary: z.unknown().optional(),
})

export const tripWorkspaceResponseSchema = z.object({
  trip: tripWorkspaceTripSchema,
  chatMessages: z.array(persistedChatMessageSchema),
})

export const tripRecordWithValidatedItinerarySchema = tripSummarySchema.extend({
  itinerary: itinerarySchema,
})

export type TripSummary = z.infer<typeof tripSummarySchema>
export type PersistedChatMessage = z.infer<typeof persistedChatMessageSchema>
export type TripWorkspaceResponse = z.infer<typeof tripWorkspaceResponseSchema>
export type TripWorkspaceTrip = z.infer<typeof tripWorkspaceTripSchema>
