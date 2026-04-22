import { Router } from 'express'

import { applyItineraryPatch } from '../../shared/apply-itinerary-patch.js'
import { chatRequestSchema, chatResponseSchema } from '../../shared/ai-contracts.js'
import { itinerarySchema } from '../../shared/itinerary-schema.js'
import { deriveTripItinerary } from '../../shared/derive-trip-itinerary.js'
import { buildChatMessages } from '../lib/build-chat-messages.js'
import { buildSystemPrompt } from '../lib/build-system-prompt.js'
import { sendChatCompletion } from '../lib/openrouter.js'
import { requireUser } from '../lib/require-user.js'
import {
  getTripWorkspaceForUser,
  persistChatTurnForTrip,
} from '../lib/trip-repository.js'

export const chatRouter = Router()

chatRouter.use(requireUser)

chatRouter.post('/', async (req, res, next) => {
  try {
    const request = req as typeof req & { accessToken: string; userId: string }
    const input = chatRequestSchema.parse(req.body)
    const workspace = await getTripWorkspaceForUser(
      request.accessToken,
      request.userId,
      input.tripId,
    )

    if (!workspace) {
      res.status(404).json({
        error: 'Trip not found.',
      })
      return
    }

    const currentItinerary = itinerarySchema.safeParse(workspace.trip.itinerary).success
      ? itinerarySchema.parse(workspace.trip.itinerary)
      : deriveTripItinerary(workspace.trip)
    const completion = await sendChatCompletion(
      buildChatMessages({
        history: workspace.chatMessages,
        systemPrompt: buildSystemPrompt(),
        userMessage: input.userMessage,
        itinerary: currentItinerary,
      }),
    )
    const chatResponse = chatResponseSchema.parse(JSON.parse(completion))
    const nextItinerary = chatResponse.itineraryPatch
      ? applyItineraryPatch(currentItinerary, chatResponse.itineraryPatch)
      : currentItinerary

    await persistChatTurnForTrip(request.accessToken, input.tripId, nextItinerary, [
      {
        role: 'user',
        content: input.userMessage,
      },
      {
        role: 'assistant',
        content: chatResponse.assistantMessage,
      },
    ])

    res.json(chatResponse)
  } catch (error) {
    next(error)
  }
})
