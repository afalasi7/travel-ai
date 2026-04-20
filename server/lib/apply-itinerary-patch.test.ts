import { describe, expect, it } from 'vitest'

import type { Itinerary, ItineraryPatch } from '../../shared/itinerary-schema.js'
import { applyItineraryPatch } from '../../shared/apply-itinerary-patch.js'

describe('applyItineraryPatch', () => {
  it('merges assistant changes without dropping untouched days', () => {
    const current: Itinerary = {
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

    const patch: ItineraryPatch = {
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

  it('throws when the patch references an unknown cityId', () => {
    const current: Itinerary = {
      title: 'Japan Summer Escape',
      cities: [
        {
          id: 'tokyo',
          name: 'Tokyo',
          startDate: '2026-07-02',
          endDate: '2026-07-05',
          days: [],
        },
      ],
    }

    expect(() =>
      applyItineraryPatch(current, {
        cityUpdates: [{ cityId: 'osaka', dayUpdates: [] }],
      }),
    ).toThrow('Unknown cityId in itinerary patch: osaka')
  })

  it('throws when the patch references an unknown dayId', () => {
    const current: Itinerary = {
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
              items: [],
            },
          ],
        },
      ],
    }

    expect(() =>
      applyItineraryPatch(current, {
        cityUpdates: [
          {
            cityId: 'tokyo',
            dayUpdates: [{ dayId: 'day-2', items: [] }],
          },
        ],
      }),
    ).toThrow('Unknown dayId in itinerary patch for city tokyo: day-2')
  })

  it('throws when the patch contains duplicate city updates', () => {
    const current: Itinerary = {
      title: 'Japan Summer Escape',
      cities: [
        {
          id: 'tokyo',
          name: 'Tokyo',
          startDate: '2026-07-02',
          endDate: '2026-07-05',
          days: [],
        },
      ],
    }

    expect(() =>
      applyItineraryPatch(current, {
        cityUpdates: [
          { cityId: 'tokyo', dayUpdates: [] },
          { cityId: 'tokyo', dayUpdates: [] },
        ],
      }),
    ).toThrow('Duplicate cityId in itinerary patch: tokyo')
  })

  it('throws when the patch contains duplicate day updates for a city', () => {
    const current: Itinerary = {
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
              items: [],
            },
          ],
        },
      ],
    }

    expect(() =>
      applyItineraryPatch(current, {
        cityUpdates: [
          {
            cityId: 'tokyo',
            dayUpdates: [
              { dayId: 'day-1', items: [] },
              { dayId: 'day-1', items: [] },
            ],
          },
        ],
      }),
    ).toThrow('Duplicate dayId in itinerary patch for city tokyo: day-1')
  })
})
