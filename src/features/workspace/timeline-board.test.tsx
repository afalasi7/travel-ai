import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { Itinerary } from '../../../shared/itinerary-schema'
import { TimelineBoard } from './TimelineBoard'
import { WorkspacePage } from './WorkspacePage'
import type { WorkspaceItinerary } from './workspace-types'

const TEST_TRIP_ID = '11111111-1111-4111-8111-111111111111'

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

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        trip: {
          id: '11111111-1111-4111-8111-111111111111',
          title: 'Japan Summer Escape',
          destination_summary: 'Tokyo and Kyoto',
          starts_on: '2026-07-02',
          ends_on: '2026-07-08',
          updated_at: '2026-04-20T12:00:00.000Z',
          itinerary: {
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
                ],
              },
            ],
          },
        },
        chatMessages: [
          {
            id: 'chat-1',
            role: 'assistant',
            content: 'Start in Tokyo and pace day one lightly.',
            created_at: '2026-04-20T12:10:00.000Z',
          },
        ],
      }),
    } as Response)

    render(
      <MemoryRouter initialEntries={['/trips/11111111-1111-4111-8111-111111111111']}>
        <Routes>
          <Route path="/trips/:tripId" element={<WorkspacePage />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByText(/loading workspace/i)).toBeInTheDocument()
  })

  it('hydrates the workspace from the trip API and shows prior chat history', async () => {
    authMocks.useAuth.mockReturnValue({
      loading: false,
      session: { access_token: 'access-token-123' },
    })

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        trip: {
          id: '11111111-1111-4111-8111-111111111111',
          title: 'Japan Summer Escape',
          destination_summary: 'Tokyo and Kyoto',
          starts_on: '2026-07-02',
          ends_on: '2026-07-08',
          updated_at: '2026-04-20T12:00:00.000Z',
          itinerary: {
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
                ],
              },
            ],
          },
        },
        chatMessages: [
          {
            id: 'chat-1',
            role: 'assistant',
            content: 'Start in Tokyo and pace day one lightly.',
            created_at: '2026-04-20T12:10:00.000Z',
          },
        ],
      }),
    } as Response)

    render(
      <MemoryRouter initialEntries={['/trips/11111111-1111-4111-8111-111111111111']}>
        <Routes>
          <Route path="/trips/:tripId" element={<WorkspacePage />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: /japan summer escape/i })).toBeInTheDocument()
    expect(screen.getByText('Tokyo')).toBeInTheDocument()
    expect(screen.getByText(/start in tokyo and pace day one lightly/i)).toBeInTheDocument()
    expect(screen.getByText(/trip id: 11111111-1111-4111-8111-111111111111/i)).toBeInTheDocument()
  })

  it('derives a starter itinerary locally when the persisted itinerary is empty', async () => {
    authMocks.useAuth.mockReturnValue({
      loading: false,
      session: { access_token: 'access-token-123' },
    })

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        trip: {
          id: '11111111-1111-4111-8111-111111111111',
          title: 'Japan Summer Escape',
          destination_summary: 'Tokyo and Kyoto',
          starts_on: '2026-07-02',
          ends_on: '2026-07-08',
          updated_at: '2026-04-20T12:00:00.000Z',
          itinerary: {},
        },
        chatMessages: [],
      }),
    } as Response)

    render(
      <MemoryRouter initialEntries={['/trips/11111111-1111-4111-8111-111111111111']}>
        <Routes>
          <Route path="/trips/:tripId" element={<WorkspacePage />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: /japan summer escape/i })).toBeInTheDocument()
    expect(screen.getByText(/tokyo and kyoto/i)).toBeInTheDocument()
  })

  it('applies itinerary patches from the chat flow to the timeline locally', async () => {
    const user = userEvent.setup()

    authMocks.useAuth.mockReturnValue({
      loading: false,
      session: { access_token: 'access-token-123' },
    })

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          trip: {
            id: TEST_TRIP_ID,
            title: 'Japan Summer Escape',
            destination_summary: 'Tokyo and Kyoto',
            starts_on: '2026-07-02',
            ends_on: '2026-07-08',
            updated_at: '2026-04-20T12:00:00.000Z',
            itinerary: {
              title: 'Japan Summer Escape',
              summary: 'A practical first draft.',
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
                      items: [
                        {
                          type: 'activity',
                          title: 'Arrive, check in, and take an easy neighborhood walk',
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          },
          chatMessages: [],
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          assistantMessage: 'I slowed down day one.',
          itineraryPatch: {
            summary: 'Take arrival day slowly.',
            cityUpdates: [
              {
                cityId: 'tokyo',
                dayUpdates: [
                  {
                    dayId: 'day-1',
                    items: [{ type: 'note', title: 'Check into the hotel and rest nearby' }],
                  },
                ],
              },
            ],
          },
        }),
      } as Response)

    render(
      <MemoryRouter initialEntries={['/trips/11111111-1111-4111-8111-111111111111']}>
        <Routes>
          <Route path="/trips/:tripId" element={<WorkspacePage />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(
      await screen.findByText(/arrive, check in, and take an easy neighborhood walk/i),
    ).toBeInTheDocument()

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
      (fetchSpy.mock.calls[1]?.[1] as RequestInit).body as string,
    ) as {
      itinerary?: Itinerary
    }

    expect(requestBody.itinerary?.cities[0]?.id).toBe('tokyo')
    expect(requestBody.itinerary?.cities[0]?.days[0]?.id).toBe('day-1')
  })
})
