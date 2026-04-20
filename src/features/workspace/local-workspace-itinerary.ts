import { deriveTripItinerary } from '../../../shared/derive-trip-itinerary'
import type { Itinerary } from '../../../shared/itinerary-schema'

export function createLocalWorkspaceItinerary(tripId: string): Itinerary {
  return deriveTripItinerary({
    id: tripId,
    title: `Trip ${tripId}`,
    destination_summary: '',
    starts_on: null,
    ends_on: null,
  })
}
