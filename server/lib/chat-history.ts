import type { Itinerary } from '../../shared/itinerary-schema.js'

type ChatMessage = {
  role: 'system' | 'user'
  content: string
}

type BuildChatHistoryInput = {
  systemPrompt: string
  userMessage: string
  itinerary?: Itinerary
}

export function buildChatHistory({
  systemPrompt,
  userMessage,
  itinerary,
}: BuildChatHistoryInput): ChatMessage[] {
  const messages: ChatMessage[] = [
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
