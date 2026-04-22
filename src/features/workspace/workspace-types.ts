import type { Itinerary, ItineraryPatch } from '../../../shared/itinerary-schema'
import type { PersistedChatMessage } from '../../../shared/trip-contracts'

export type TimelineBoardProps = {
  itinerary: WorkspaceItinerary
  tripTitle?: string
  destinationSummary?: string
}

export type WorkspacePlaceholderItinerary = {
  title: string
  cities: []
  isPlaceholder: true
}

export type WorkspaceItinerary = Itinerary | WorkspacePlaceholderItinerary

export type WorkspaceShellProps = {
  tripId: string
}

export type ChatPanelProps = WorkspaceShellProps & {
  initialMessages?: PersistedChatMessage[]
  itinerary: Itinerary
  onItineraryPatch?: (patch: ItineraryPatch) => void
}

export const placeholderItinerary: WorkspacePlaceholderItinerary = {
  title: 'Untitled trip',
  cities: [],
  isPlaceholder: true,
}
