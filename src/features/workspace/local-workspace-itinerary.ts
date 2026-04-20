import type { Itinerary } from '../../../shared/itinerary-schema'

export function createLocalWorkspaceItinerary(tripId: string): Itinerary {
  return {
    title: `Draft plan for ${tripId}`,
    summary: 'A local planning draft until trip persistence lands.',
    cities: [
      {
        id: `city-${tripId}`,
        name: 'Tokyo',
        startDate: '2026-07-02',
        endDate: '2026-07-05',
        days: [
          {
            id: `day-1-${tripId}`,
            date: '2026-07-02',
            items: [
              {
                type: 'activity',
                title: 'Arrive, check in, and take an easy neighborhood walk',
              },
            ],
          },
          {
            id: `day-2-${tripId}`,
            date: '2026-07-03',
            items: [
              {
                type: 'restaurant',
                title: 'Dinner reservation near Shinjuku Station',
              },
            ],
          },
        ],
      },
    ],
  }
}
