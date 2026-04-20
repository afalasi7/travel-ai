import type { Itinerary } from '../../shared/itinerary-schema.js'

type PromptMessage = {
  role: 'system' | 'user'
  content: string
}

type BuildChatMessagesInput = {
  systemPrompt: string
  userMessage: string
  itinerary?: Itinerary
}

export function buildChatMessages({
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
