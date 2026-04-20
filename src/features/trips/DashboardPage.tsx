import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '../../app/providers/AuthProvider'
import { apiGet } from '../../lib/http'
import type { TripSummary } from '../../../shared/trip-contracts'
import { NewTripDialog } from './NewTripDialog'

export function DashboardPage() {
  const { loading, session } = useAuth()
  const accessToken = session?.access_token ?? null
  const [trips, setTrips] = useState<TripSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  useEffect(() => {
    if (loading) {
      return
    }

    if (!accessToken) {
      setTrips([])
      setErrorMessage('Unable to load trips right now.')
      setIsLoading(false)
      return
    }

    const activeAccessToken = accessToken

    let isActive = true

    async function loadTrips() {
      try {
        const nextTrips = await apiGet<TripSummary[]>('/trips', activeAccessToken)

        if (isActive) {
          setTrips(nextTrips)
          setErrorMessage(null)
        }
      } catch (error) {
        if (isActive) {
          setErrorMessage(
            error instanceof Error ? error.message : 'Unable to load trips right now.',
          )
        }
      } finally {
        if (isActive) {
          setIsLoading(false)
        }
      }
    }

    void loadTrips()

    return () => {
      isActive = false
    }
  }, [accessToken, loading])

  return (
    <main className="trip-dashboard">
      <section className="trip-hero">
        <div>
          <p className="auth-kicker">Travel AI</p>
          <h1>Your trips</h1>
          <p>
            Keep every route in one place, then open the workspace when you are
            ready to shape the details.
          </p>
        </div>
        <button className="trip-button" onClick={() => setIsDialogOpen(true)} type="button">
          New trip
        </button>
      </section>

      <section className="trip-list-shell" aria-live="polite">
        {isLoading ? <p className="trip-state">Loading trips...</p> : null}
        {errorMessage ? <p className="trip-state trip-state--error">{errorMessage}</p> : null}

        {!isLoading && !errorMessage && trips.length === 0 ? (
          <p className="trip-state">
            No trips yet. Start one and the workspace will pick it up next.
          </p>
        ) : null}

        {!isLoading && !errorMessage && trips.length > 0 ? (
          <ul className="trip-list">
            {trips.map((trip) => (
              <li className="trip-card" key={trip.id}>
                <Link aria-label={`Open ${trip.title}`} to={`/trips/${trip.id}`}>
                  <div>
                    <h2>{trip.title}</h2>
                    <p>{trip.destination_summary}</p>
                  </div>
                </Link>
                <dl className="trip-card__meta">
                  <div>
                    <dt>Dates</dt>
                    <dd>{formatTripDates(trip.starts_on, trip.ends_on)}</dd>
                  </div>
                  <div>
                    <dt>Updated</dt>
                    <dd>{formatUpdatedAt(trip.updated_at)}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <NewTripDialog
        accessToken={accessToken}
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onCreated={(trip) =>
          setTrips((currentTrips) => [
            {
              ...trip,
              starts_on: null,
              ends_on: null,
              updated_at: new Date().toISOString(),
            },
            ...currentTrips,
          ])
        }
      />
    </main>
  )
}

function formatTripDates(startsOn: string | null, endsOn: string | null) {
  if (!startsOn && !endsOn) {
    return 'Dates coming soon'
  }

  if (startsOn && endsOn) {
    return `${startsOn} to ${endsOn}`
  }

  return startsOn ?? endsOn ?? 'Dates coming soon'
}

function formatUpdatedAt(updatedAt: string) {
  const date = new Date(updatedAt)

  if (Number.isNaN(date.getTime())) {
    return 'Recently updated'
  }

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
