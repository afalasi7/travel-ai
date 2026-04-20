import { render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

const authMocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
}))

vi.mock('../../lib/supabase/browser-client', () => ({
  supabase: {
    auth: {
      getSession: authMocks.getSession,
      onAuthStateChange: authMocks.onAuthStateChange,
    },
  },
}))

import { AuthProvider, useAuth } from './AuthProvider'

function AuthStateProbe() {
  const { loading, session } = useAuth()

  return (
    <p>{loading ? 'loading' : session ? 'authenticated' : 'anonymous'}</p>
  )
}

afterEach(() => {
  vi.clearAllMocks()
})

describe('AuthProvider', () => {
  it('clears loading when getSession rejects', async () => {
    authMocks.getSession.mockRejectedValueOnce(new Error('network down'))
    authMocks.onAuthStateChange.mockReturnValue({
      data: {
        subscription: {
          unsubscribe: vi.fn(),
        },
      },
    })

    render(
      <AuthProvider>
        <AuthStateProbe />
      </AuthProvider>,
    )

    expect(screen.getByText('loading')).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByText('anonymous')).toBeInTheDocument()
    })
  })
})
