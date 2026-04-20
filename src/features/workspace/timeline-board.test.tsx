import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import type { Itinerary } from '../../../shared/itinerary-schema'
import { TimelineBoard } from './TimelineBoard'

describe('timeline board', () => {
  it('renders the itinerary title, city, day, and item title', () => {
    const itinerary: Itinerary = {
      title: 'Iceland escape',
      cities: [
        {
          id: 'reykjavik',
          name: 'Reykjavik',
          startDate: '2026-06-01',
          endDate: '2026-06-02',
          days: [
            {
              id: 'day-1',
              date: '2026-06-01',
              items: [
                {
                  type: 'activity',
                  title: 'Blue Lagoon',
                },
              ],
            },
          ],
        },
      ],
    }

    render(<TimelineBoard itinerary={itinerary} />)

    expect(screen.getByRole('heading', { name: /iceland escape/i })).toBeInTheDocument()
    expect(screen.getByText('Reykjavik')).toBeInTheDocument()
    expect(screen.getByText('2026-06-01')).toBeInTheDocument()
    expect(screen.getByText('Blue Lagoon')).toBeInTheDocument()
  })
})
