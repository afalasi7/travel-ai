import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

import { applyItineraryPatch } from '../../../server/lib/apply-itinerary-patch'
import { ChatPanel } from './ChatPanel'
import { createLocalWorkspaceItinerary } from './local-workspace-itinerary'
import { TimelineBoard } from './TimelineBoard'
import { TripSetupPanel } from './TripSetupPanel'

export function WorkspacePage() {
  const { tripId = 'unknown-trip' } = useParams()
  const [itinerary, setItinerary] = useState(() => createLocalWorkspaceItinerary(tripId))

  useEffect(() => {
    setItinerary(createLocalWorkspaceItinerary(tripId))
  }, [tripId])

  function handleItineraryPatch(patch: Parameters<typeof applyItineraryPatch>[1]) {
    setItinerary((currentItinerary) => applyItineraryPatch(currentItinerary, patch))
  }

  return (
    <main className="workspace-page">
      <TripSetupPanel tripId={tripId} />
      <TimelineBoard itinerary={itinerary} />
      <ChatPanel
        itinerary={itinerary}
        key={tripId}
        onItineraryPatch={handleItineraryPatch}
        tripId={tripId}
      />
    </main>
  )
}
