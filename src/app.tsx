import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ErrorBoundary } from '@/components/features/error-boundary'
import { FullPageSpinner } from '@/components/ui/spinner'
import { useAuth } from '@/hooks/use-auth'

// Lazy-loaded pages
const LandingPage = lazy(() => import('@/pages/landing-page').then((m) => ({ default: m.LandingPage })))
const AuthPage = lazy(() => import('@/pages/auth-page').then((m) => ({ default: m.AuthPage })))
const InvitePage = lazy(() => import('@/pages/invite-page').then((m) => ({ default: m.InvitePage })))
const DashboardPage = lazy(() => import('@/pages/dashboard-page').then((m) => ({ default: m.DashboardPage })))
const SendFeelingPage = lazy(() => import('@/pages/send-feeling-page').then((m) => ({ default: m.SendFeelingPage })))
const MomentViewerPage = lazy(() => import('@/pages/moment-viewer-page').then((m) => ({ default: m.MomentViewerPage })))
const DatesPage = lazy(() => import('@/pages/dates-page').then((m) => ({ default: m.DatesPage })))
const GoalsPage = lazy(() => import('@/pages/goals-page').then((m) => ({ default: m.GoalsPage })))
const MessagesPage = lazy(() => import('@/pages/messages-page').then((m) => ({ default: m.MessagesPage })))
const JournalPage = lazy(() => import('@/pages/journal-page').then((m) => ({ default: m.JournalPage })))
const MilestonesPage = lazy(() => import('@/pages/milestones-page').then((m) => ({ default: m.MilestonesPage })))
const SettingsPage = lazy(() => import('@/pages/settings-page').then((m) => ({ default: m.SettingsPage })))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
    },
  },
})

function AppRoutes() {
  const { profile, couple, isAuthLoading } = useAuth()

  if (isAuthLoading) return <FullPageSpinner />

  const isAuthenticated = !!profile
  const isPaired = !!couple?.partner_b_id

  return (
    <Suspense fallback={<FullPageSpinner />}>
      <Routes>
        {/* Public */}
        <Route
          path="/"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LandingPage />}
        />
        <Route
          path="/auth"
          element={isAuthenticated ? <Navigate to={isPaired ? '/dashboard' : '/invite'} replace /> : <AuthPage />}
        />

        {/* Authenticated, unpaired */}
        <Route
          path="/invite"
          element={!isAuthenticated ? <Navigate to="/auth" replace /> : <InvitePage />}
        />

        {/* Authenticated + paired */}
        <Route path="/dashboard" element={!isAuthenticated ? <Navigate to="/auth" replace /> : <DashboardPage />} />
        <Route path="/send-feeling" element={!isAuthenticated ? <Navigate to="/auth" replace /> : <SendFeelingPage />} />
        <Route path="/moments/:id" element={!isAuthenticated ? <Navigate to="/auth" replace /> : <MomentViewerPage />} />
        <Route path="/dates" element={!isAuthenticated ? <Navigate to="/auth" replace /> : <DatesPage />} />
        <Route path="/goals" element={!isAuthenticated ? <Navigate to="/auth" replace /> : <GoalsPage />} />
        <Route path="/messages" element={!isAuthenticated ? <Navigate to="/auth" replace /> : <MessagesPage />} />
        <Route path="/journal" element={!isAuthenticated ? <Navigate to="/auth" replace /> : <JournalPage />} />
        <Route path="/milestones" element={!isAuthenticated ? <Navigate to="/auth" replace /> : <MilestonesPage />} />
        <Route path="/settings" element={!isAuthenticated ? <Navigate to="/auth" replace /> : <SettingsPage />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}

export function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}
