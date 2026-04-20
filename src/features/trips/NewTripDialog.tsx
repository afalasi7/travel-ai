import { FormEvent, useState } from 'react'

type CreatedTrip = {
  id: string
  title: string
  destination_summary: string
}

type NewTripDialogProps = {
  isOpen: boolean
  onClose: () => void
  onCreated: (trip: CreatedTrip) => void
}

export function NewTripDialog({
  isOpen,
  onClose,
  onCreated,
}: NewTripDialogProps) {
  const [title, setTitle] = useState('')
  const [destinationSummary, setDestinationSummary] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  if (!isOpen) {
    return null
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL ?? ''}/trips`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ title, destinationSummary }),
        },
      )

      if (!response.ok) {
        throw new Error('Unable to create trip right now.')
      }

      const trip = (await response.json()) as CreatedTrip
      onCreated(trip)
      setTitle('')
      setDestinationSummary('')
      onClose()
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to create trip right now.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="trip-dialog-backdrop" role="presentation" onClick={onClose}>
      <div
        aria-labelledby="new-trip-title"
        aria-modal="true"
        className="trip-dialog"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className="trip-dialog__header">
          <div>
            <p className="auth-kicker">Start a route</p>
            <h2 id="new-trip-title">New trip</h2>
          </div>
          <button
            className="trip-dialog__close"
            onClick={onClose}
            type="button"
          >
            Close
          </button>
        </div>

        <form className="trip-form" onSubmit={handleSubmit}>
          <label className="auth-field">
            <span>Trip title</span>
            <input
              name="title"
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Summer in Japan"
              required
              value={title}
            />
          </label>

          <label className="auth-field">
            <span>Destination summary</span>
            <input
              name="destinationSummary"
              onChange={(event) => setDestinationSummary(event.target.value)}
              placeholder="Tokyo, Kyoto, and Osaka"
              required
              value={destinationSummary}
            />
          </label>

          {errorMessage ? (
            <p className="auth-feedback auth-feedback--error">{errorMessage}</p>
          ) : null}

          <div className="trip-dialog__actions">
            <button
              className="trip-button trip-button--secondary"
              onClick={onClose}
              type="button"
            >
              Cancel
            </button>
            <button className="trip-button" disabled={isSubmitting} type="submit">
              {isSubmitting ? 'Creating...' : 'Create trip'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
