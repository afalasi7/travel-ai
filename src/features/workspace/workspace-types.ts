import type { Itinerary } from '../../../shared/itinerary-schema'

export type TimelineBoardProps = {
  itinerary: WorkspaceItinerary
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

export const placeholderItinerary: WorkspacePlaceholderItinerary = {
  title: 'Untitled trip',
  cities: [],
  isPlaceholder: true,
}
