import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import type { Itinerary } from '../../../shared/itinerary-schema'
import { TimelineBoard } from './TimelineBoard'
import { WorkspacePage } from './WorkspacePage'
import type { WorkspaceItinerary } from './workspace-types'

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

  it('renders the empty state for an explicit workspace shell itinerary', () => {
    const itinerary: WorkspaceItinerary = {
      title: 'Untitled trip',
      cities: [],
      isPlaceholder: true,
    }

    render(<TimelineBoard itinerary={itinerary} />)

    expect(screen.getByRole('heading', { name: /untitled trip/i })).toBeInTheDocument()
    expect(
      screen.getByText(/start by adding destinations and the day-by-day plan will appear here/i),
    ).toBeInTheDocument()
  })

  it('reads the route trip id in the workspace shell', () => {
    render(
      <MemoryRouter initialEntries={['/trips/trip-123']}>
        <Routes>
          <Route path="/trips/:tripId" element={<WorkspacePage />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByText(/trip id: trip-123/i)).toBeInTheDocument()
  })
})
