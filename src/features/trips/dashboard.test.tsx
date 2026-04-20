import { render, screen, waitFor } from '@testing-library/react'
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
})
