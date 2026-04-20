import { describe, expect, it } from 'vitest'

import { applyItineraryPatch } from './apply-itinerary-patch'

describe('applyItineraryPatch', () => {
  it('merges assistant changes without dropping untouched days', () => {
    const current = {
      title: 'Japan Summer Escape',
      cities: [
        {
          id: 'tokyo',
          name: 'Tokyo',
          startDate: '2026-07-02',
          endDate: '2026-07-05',
          days: [
            {
              id: 'day-1',
              date: '2026-07-02',
              items: [{ type: 'activity', title: 'Shibuya walk' }],
            },
            {
              id: 'day-2',
              date: '2026-07-03',
              items: [{ type: 'restaurant', title: 'Sushi dinner' }],
            },
          ],
        },
      ],
    }

    const patch = {
      summary: 'Slow down day 2 and add a hotel note.',
      cityUpdates: [
        {
          cityId: 'tokyo',
          dayUpdates: [
            {
              dayId: 'day-2',
              items: [
                { type: 'activity', title: 'TeamLab visit' },
                { type: 'hotel', title: 'Stay in Shinjuku for easier train access' },
              ],
            },
          ],
        },
      ],
    }

    const next = applyItineraryPatch(current, patch)

    expect(next.cities[0].days).toHaveLength(2)
    expect(next.cities[0].days[1].items[1].type).toBe('hotel')
  })
})
