import type { RouteObject } from 'react-router-dom'

import { AuthProvider } from './providers/AuthProvider'
import { ForgotPasswordPage } from '../features/auth/ForgotPasswordPage'
import { LoginPage } from '../features/auth/LoginPage'
import { ProtectedRoute } from '../features/auth/ProtectedRoute'
import { SignupPage } from '../features/auth/SignupPage'
import { DashboardPage } from '../features/trips/DashboardPage'
import { WorkspacePreviewPage } from '../features/workspace/WorkspacePreviewPage'
import { WorkspacePage } from '../features/workspace/WorkspacePage'

export const appRoutes: RouteObject[] = [
  {
    path: '/',
    element: (
      <AuthProvider>
        <ProtectedRoute />
      </AuthProvider>
    ),
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: 'trips/:tripId',
        element: <WorkspacePage />,
      },
    ],
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/signup',
    element: <SignupPage />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPasswordPage />,
  },
  {
    path: '/preview/workspace',
    element: (
      <AuthProvider>
        <WorkspacePreviewPage />
      </AuthProvider>
    ),
  },
]
