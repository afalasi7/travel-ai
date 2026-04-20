import type { Itinerary } from '../../../shared/itinerary-schema'

export type TimelineBoardProps = {
  itinerary: Itinerary
}

export const placeholderItinerary: Itinerary = {
  title: 'Untitled trip',
  cities: [],
}
