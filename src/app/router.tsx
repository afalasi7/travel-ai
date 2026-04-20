import type { RouteObject } from 'react-router-dom'
import { Navigate } from 'react-router-dom'

function PublicLanding() {
  return (
    <main className="public-landing">
      <section className="public-landing__card">
        <p className="public-landing__eyebrow">Travel AI</p>
        <h1>Plan smarter trips</h1>
        <p className="public-landing__body">
          Map out every stop, keep the whole trip in one place, and come back
          to refine it later.
        </p>
      </section>
    </main>
  )
}

export const appRoutes: RouteObject[] = [
  {
    path: '/',
    element: <Navigate to="/login" replace />,
  },
  {
    path: '/login',
    element: <PublicLanding />,
  },
]

