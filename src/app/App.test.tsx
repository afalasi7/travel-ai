import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import { appRoutes } from './router'

function MemoryRouterProvider({
  router,
}: {
  router: ReturnType<typeof createMemoryRouter>
}) {
  return <RouterProvider router={router} />
}

describe('app shell', () => {
  it('renders the public welcome copy on /login', async () => {
    const router = createMemoryRouter(appRoutes, {
      initialEntries: ['/login'],
    })

    render(<MemoryRouterProvider router={router} />)

    expect(
      await screen.findByRole('heading', { name: /plan smarter trips/i }),
    ).toBeInTheDocument()
  })
})
