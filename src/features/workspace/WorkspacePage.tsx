import { useParams } from 'react-router-dom'

import { ChatPanel } from './ChatPanel'
import { TimelineBoard } from './TimelineBoard'
import { TripSetupPanel } from './TripSetupPanel'
import { placeholderItinerary } from './workspace-types'

export function WorkspacePage() {
  const { tripId = 'unknown-trip' } = useParams()

  return (
    <main className="workspace-page">
      <TripSetupPanel tripId={tripId} />
      <TimelineBoard itinerary={placeholderItinerary} />
      <ChatPanel key={tripId} tripId={tripId} />
    </main>
  )
}
