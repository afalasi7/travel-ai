import type { Itinerary } from '../../shared/itinerary-schema.js'
import type { PersistedChatMessage } from '../../shared/trip-contracts.js'

type PromptMessage = {
  role: 'system' | 'user' | 'assistant'
  content: string
}

type BuildChatMessagesInput = {
  systemPrompt: string
  history?: PersistedChatMessage[]
  userMessage: string
  itinerary?: Itinerary
}

export function buildChatMessages({
  history = [],
  systemPrompt,
  userMessage,
  itinerary,
}: BuildChatMessagesInput): PromptMessage[] {
  const messages: PromptMessage[] = [
    {
      role: 'system',
      content: systemPrompt,
    },
  ]

  messages.push(
    ...history.map((message) => ({
      role: message.role,
      content: message.content,
    })),
  )

  if (itinerary) {
    messages.push({
      role: 'user',
      content: `Current itinerary context: ${JSON.stringify(itinerary)}`,
    })
  }

  messages.push({
    role: 'user',
    content: userMessage,
  })

  return messages
}
