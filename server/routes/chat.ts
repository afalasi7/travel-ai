import { Router } from 'express'

import { chatRequestSchema, chatResponseSchema } from '../../shared/ai-contracts.js'
import { buildChatMessages } from '../lib/build-chat-messages.js'
import { buildSystemPrompt } from '../lib/build-system-prompt.js'
import { sendChatCompletion } from '../lib/openrouter.js'
import { requireUser } from '../lib/require-user.js'

export const chatRouter = Router()

chatRouter.use(requireUser)

chatRouter.post('/', async (req, res, next) => {
  try {
    const input = chatRequestSchema.parse(req.body)
    const completion = await sendChatCompletion(
      buildChatMessages({
        systemPrompt: buildSystemPrompt(),
        userMessage: input.userMessage,
        itinerary: input.itinerary,
      }),
    )

    res.json(chatResponseSchema.parse(JSON.parse(completion)))
  } catch (error) {
    next(error)
  }
})
