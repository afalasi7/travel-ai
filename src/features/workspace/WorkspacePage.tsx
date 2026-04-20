import { ChatPanel } from './ChatPanel'
import { TimelineBoard } from './TimelineBoard'
import { TripSetupPanel } from './TripSetupPanel'
import { placeholderItinerary } from './workspace-types'

export function WorkspacePage() {
  return (
    <main className="workspace-page">
      <TripSetupPanel />
      <TimelineBoard itinerary={placeholderItinerary} />
      <ChatPanel />
    </main>
  )
}
