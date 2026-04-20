import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

const authMocks = vi.hoisted(() => ({
  useAuth: vi.fn(),
}))

vi.mock('../../app/providers/AuthProvider', () => ({
  useAuth: authMocks.useAuth,
}))

import { DashboardPage } from './DashboardPage'

afterEach(() => {
  vi.clearAllMocks()
  vi.restoreAllMocks()
})

describe('trip dashboard', () => {
  it('renders a New trip button', () => {
    authMocks.useAuth.mockReturnValue({
      loading: false,
      session: { access_token: 'access-token-123' },
    })

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => [],
    } as Response)

    render(<DashboardPage />)

    expect(screen.getByRole('button', { name: /new trip/i })).toBeInTheDocument()
  })

  it('shows the empty state and sends the bearer token when loading trips', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => [],
    } as Response)

    authMocks.useAuth.mockReturnValue({
      loading: false,
      session: { access_token: 'access-token-123' },
    })

    render(<DashboardPage />)

    expect(await screen.findByText(/no trips yet/i)).toBeInTheDocument()

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        `${import.meta.env.VITE_API_BASE_URL ?? ''}/trips`,
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer access-token-123',
          }),
        }),
      )
    })
  })

  it('shows the API error message when trip loading fails', async () => {
    authMocks.useAuth.mockReturnValue({
      loading: false,
      session: { access_token: 'access-token-123' },
    })

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      json: async () => ({ error: 'Trips are temporarily unavailable.' }),
    } as Response)

    render(<DashboardPage />)

    expect(
      await screen.findByText(/trips are temporarily unavailable/i),
    ).toBeInTheDocument()
  })

  it('renders each trip card as a workspace link', async () => {
    authMocks.useAuth.mockReturnValue({
      loading: false,
      session: { access_token: 'access-token-123' },
    })

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => [
        {
          id: '11111111-1111-4111-8111-111111111111',
          title: 'Japan Summer Escape',
          destination_summary: 'Tokyo and Kyoto',
          starts_on: '2026-07-02',
          ends_on: '2026-07-08',
          updated_at: '2026-04-20T12:00:00.000Z',
        },
      ],
    } as Response)

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    )

    const tripLink = await screen.findByRole('link', { name: /open japan summer escape/i })
    expect(tripLink).toHaveAttribute('href', '/trips/11111111-1111-4111-8111-111111111111')
  })
})
