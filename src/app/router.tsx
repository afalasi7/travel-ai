import type { RouteObject } from 'react-router-dom'
import { Navigate } from 'react-router-dom'

import { PublicLanding } from './PublicLanding'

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
