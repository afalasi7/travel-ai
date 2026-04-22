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
  const promptSuggestions = [
    'Keep this trip refined but realistic.',
    'Shift this plan toward colder weather and indoor culture.',
    'Make the hotel and restaurant mix more luxurious.',
  ]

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
    <section className="studio-console" aria-label="Trip chat">
      <header className="studio-console__header">
        <div>
          <p className="studio-console__eyebrow">OpenRouter planner</p>
          <h2>AI planning console</h2>
        </div>
        <p className="studio-console__scope">Trip scope: {tripId}</p>
      </header>

      <div className="studio-console__suggestions" aria-label="Prompt suggestions">
        {promptSuggestions.map((suggestion) => (
          <button key={suggestion} onClick={() => setDraft(suggestion)} type="button">
            {suggestion}
          </button>
        ))}
      </div>

      <div className="studio-console__messages" aria-live="polite">
        {messages.length === 0 ? (
          <p className="studio-console__empty">
            Ask for pacing, city splits, weather-specific ideas, or a sharper luxury mix.
          </p>
        ) : (
          messages.map((message) => (
            <article
              className={`studio-message studio-message--${message.role}`}
              key={message.id}
            >
              <p className="studio-message__label">{message.role === 'user' ? 'You' : 'AI'}</p>
              <p className="studio-message__body">
                {message.content}
                {message.status === 'failed' ? ' (failed to send)' : ''}
              </p>
            </article>
          ))
        )}

        {errorMessage ? <p className="studio-console__status">{errorMessage}</p> : null}
        {isSending ? <p className="studio-console__status">Sending...</p> : null}
        {!accessToken ? (
          <p className="studio-console__status">Sign in again to continue the planning chat.</p>
        ) : null}
      </div>

      <form className="studio-console__composer" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="trip-chat-message">
          Message
        </label>
        <textarea
          id="trip-chat-message"
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Make changes, add new features, ask for anything."
          rows={4}
          value={draft}
        />
        <div className="studio-console__composer-actions">
          <button disabled={!accessToken || isSending || draft.trim().length === 0} type="submit">
            {isSending ? 'Sending...' : 'Send'}
          </button>
        </div>
      </form>
    </section>
  )
}
