import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { Itinerary } from '../../../shared/itinerary-schema'
import { TimelineBoard } from './TimelineBoard'
import { WorkspacePage } from './WorkspacePage'
import type { WorkspaceItinerary } from './workspace-types'

const authMocks = vi.hoisted(() => ({
  useAuth: vi.fn(),
}))

vi.mock('../../app/providers/AuthProvider', () => ({
  useAuth: authMocks.useAuth,
}))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  vi.restoreAllMocks()
})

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
    authMocks.useAuth.mockReturnValue({
      loading: false,
      session: { access_token: 'access-token-123' },
    })

    render(
      <MemoryRouter initialEntries={['/trips/trip-123']}>
        <Routes>
          <Route path="/trips/:tripId" element={<WorkspacePage />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByText(/trip id: trip-123/i)).toBeInTheDocument()
  })

  it('applies itinerary patches from the chat flow to the timeline locally', async () => {
    const user = userEvent.setup()

    authMocks.useAuth.mockReturnValue({
      loading: false,
      session: { access_token: 'access-token-123' },
    })

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        assistantMessage: 'I slowed down day one.',
        itineraryPatch: {
          summary: 'Take arrival day slowly.',
          cityUpdates: [
            {
              cityId: 'city-trip-123',
              dayUpdates: [
                {
                  dayId: 'day-1-trip-123',
                  items: [{ type: 'note', title: 'Check into the hotel and rest nearby' }],
                },
              ],
            },
          ],
        },
      }),
    } as Response)

    render(
      <MemoryRouter initialEntries={['/trips/trip-123']}>
        <Routes>
          <Route path="/trips/:tripId" element={<WorkspacePage />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByText(/arrive, check in, and take an easy neighborhood walk/i)).toBeInTheDocument()

    await user.type(
      screen.getByLabelText(/message/i),
      'Make the first day lighter after the flight.',
    )
    await user.click(screen.getByRole('button', { name: /^send$/i }))

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        `${import.meta.env.VITE_API_BASE_URL ?? ''}/chat`,
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            Authorization: 'Bearer access-token-123',
          }),
          body: expect.any(String),
        }),
      )
    })

    expect(await screen.findByText(/check into the hotel and rest nearby/i)).toBeInTheDocument()
    expect(screen.queryByText(/arrive, check in, and take an easy neighborhood walk/i)).not.toBeInTheDocument()

    const requestBody = JSON.parse(
      (fetchSpy.mock.calls[0]?.[1] as RequestInit).body as string,
    ) as {
      itinerary?: Itinerary
    }

    expect(requestBody.itinerary?.cities[0]?.id).toBe('city-trip-123')
    expect(requestBody.itinerary?.cities[0]?.days[0]?.id).toBe('day-1-trip-123')
  })
})
