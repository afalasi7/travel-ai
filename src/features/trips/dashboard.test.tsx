import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { DashboardPage } from './DashboardPage'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('trip dashboard', () => {
  it('renders a New trip button', () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => [],
    } as Response)

    render(<DashboardPage />)

    expect(screen.getByRole('button', { name: /new trip/i })).toBeInTheDocument()
  })
})
