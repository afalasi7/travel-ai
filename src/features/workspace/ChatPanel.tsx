import { useEffect, useState, type FormEvent } from 'react'
import { z } from 'zod'

import { useAuth } from '../../app/providers/AuthProvider'
import { apiPost } from '../../lib/http'
import type { chatResponseSchema } from '../../../shared/ai-contracts'
import type { ChatPanelProps } from './workspace-types'
import type { PersistedChatMessage } from '../../../shared/trip-contracts'

type ChatMessage = PersistedChatMessage & {
  status?: 'failed'
}

type ChatResponse = z.infer<typeof chatResponseSchema>

export function ChatPanel({
  tripId,
  itinerary,
  initialMessages = [],
  onItineraryPatch,
}: ChatPanelProps) {
  const { session } = useAuth()
  const accessToken = session?.access_token ?? null
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [draft, setDraft] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSending, setIsSending] = useState(false)

  useEffect(() => {
    setMessages(initialMessages)
  }, [initialMessages])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedDraft = draft.trim()

    if (!trimmedDraft || !accessToken || isSending) {
      return
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmedDraft,
      created_at: new Date().toISOString(),
    }

    setMessages((currentMessages) => [...currentMessages, userMessage])
    setDraft('')
    setErrorMessage(null)
    setIsSending(true)

    try {
      const response = await apiPost<ChatResponse>('/chat', accessToken, {
        tripId,
        userMessage: trimmedDraft,
        itinerary,
      })

      if (response.itineraryPatch && onItineraryPatch) {
        onItineraryPatch(response.itineraryPatch)
      }

      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: response.assistantMessage,
          created_at: new Date().toISOString(),
        },
      ])
    } catch (error) {
      setMessages((currentMessages) =>
        currentMessages.map((message) =>
          message.id === userMessage.id ? { ...message, status: 'failed' } : message,
        ),
      )
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to send your message right now.',
      )
    } finally {
      setIsSending(false)
    }
  }

  return (
    <aside className="workspace-panel" aria-label="Trip chat">
      <header className="workspace-panel__header">
        <p className="workspace-panel__eyebrow">AI copilot</p>
        <h2>Chat</h2>
      </header>

      <p className="workspace-panel__body">Trip scope: {tripId}</p>

      <div className="workspace-panel__body" aria-live="polite">
        {messages.length === 0 ? (
          <p>Ask for pacing, city splits, or the next itinerary move.</p>
        ) : (
          messages.map((message) => (
            <p key={message.id}>
              <strong>{message.role === 'user' ? 'You' : 'AI'}:</strong> {message.content}
              {message.status === 'failed' ? ' (failed to send)' : ''}
            </p>
          ))
        )}

        {errorMessage ? <p>{errorMessage}</p> : null}
        {isSending ? <p>Sending...</p> : null}
        {!accessToken ? <p>Sign in again to continue the planning chat.</p> : null}
      </div>

      <form className="workspace-panel__body" onSubmit={handleSubmit}>
        <label htmlFor="trip-chat-message">Message</label>
        <textarea
          id="trip-chat-message"
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask the planner what to refine next."
          rows={4}
          value={draft}
        />
        <button disabled={!accessToken || isSending || draft.trim().length === 0} type="submit">
          {isSending ? 'Sending...' : 'Send'}
        </button>
      </form>
    </aside>
  )
}
