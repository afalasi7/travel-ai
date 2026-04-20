import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'

import { applyItineraryPatch } from '../../../shared/apply-itinerary-patch'
import { itinerarySchema } from '../../../shared/itinerary-schema'
import { deriveTripItinerary } from '../../../shared/derive-trip-itinerary'
import type { TripWorkspaceResponse, TripWorkspaceTrip } from '../../../shared/trip-contracts'
import { tripWorkspaceResponseSchema } from '../../../shared/trip-contracts'
import { useAuth } from '../../app/providers/AuthProvider'
import { apiGet } from '../../lib/http'
import { ChatPanel } from './ChatPanel'
import { TimelineBoard } from './TimelineBoard'
import { TripSetupPanel } from './TripSetupPanel'

export function WorkspacePage() {
  const { tripId = 'unknown-trip' } = useParams()
  const { loading, session } = useAuth()
  const accessToken = session?.access_token ?? null
  const [itinerary, setItinerary] = useState(() =>
    deriveTripItinerary({
      id: tripId,
      title: `Trip ${tripId}`,
      destination_summary: '',
      starts_on: null,
      ends_on: null,
    }),
  )
  const [chatMessages, setChatMessages] = useState<TripWorkspaceResponse['chatMessages']>([])
  const [tripDetails, setTripDetails] = useState<TripWorkspaceTrip | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const fallbackTrip = useMemo(
    () => ({
      id: tripId,
      title: tripDetails?.title ?? `Trip ${tripId}`,
      destination_summary: tripDetails?.destination_summary ?? '',
      starts_on: tripDetails?.starts_on ?? null,
      ends_on: tripDetails?.ends_on ?? null,
    }),
    [tripDetails, tripId],
  )

  useEffect(() => {
    if (loading) {
      return
    }

    if (!accessToken) {
      setErrorMessage('Sign in again to load this trip.')
      setIsLoading(false)
      return
    }

    let isActive = true
    const activeAccessToken = accessToken
    setIsLoading(true)

    async function loadWorkspace() {
      try {
        const response = tripWorkspaceResponseSchema.parse(
          await apiGet(`/trips/${tripId}`, activeAccessToken),
        )
        const nextItinerary = itinerarySchema.safeParse(response.trip.itinerary).success
          ? itinerarySchema.parse(response.trip.itinerary)
          : deriveTripItinerary(response.trip)

        if (!isActive) {
          return
        }

        setTripDetails(response.trip)
        setItinerary(nextItinerary)
        setChatMessages(response.chatMessages)
        setErrorMessage(null)
      } catch (error) {
        if (!isActive) {
          return
        }

        setErrorMessage(
          error instanceof Error ? error.message : 'Unable to load this workspace right now.',
        )
      } finally {
        if (isActive) {
          setIsLoading(false)
        }
      }
    }

    void loadWorkspace()

    return () => {
      isActive = false
    }
  }, [accessToken, loading, tripId])

  function handleItineraryPatch(patch: Parameters<typeof applyItineraryPatch>[1]) {
    setItinerary((currentItinerary) => applyItineraryPatch(currentItinerary, patch))
  }

  if (isLoading) {
    return (
      <main className="workspace-page">
        <p className="workspace-panel__body">Loading workspace...</p>
      </main>
    )
  }

  if (errorMessage) {
    return (
      <main className="workspace-page">
        <p className="workspace-panel__body">{errorMessage}</p>
      </main>
    )
  }

  return (
    <main className="workspace-page">
      <TripSetupPanel
        destinationSummary={fallbackTrip.destination_summary}
        endsOn={fallbackTrip.ends_on}
        startsOn={fallbackTrip.starts_on}
        title={fallbackTrip.title}
        tripId={tripId}
      />
      <TimelineBoard itinerary={itinerary} />
      <ChatPanel
        initialMessages={chatMessages}
        itinerary={itinerary}
        key={tripId}
        onItineraryPatch={handleItineraryPatch}
        tripId={tripId}
      />
    </main>
  )
}
