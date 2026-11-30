import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { useEffect } from 'react'
import { api } from '@/lib/axios'
import { useAuthStore } from '@/store/authStore'
import { AuthPage } from '@/features/auth/AuthPage'
import { ProfilePage } from '@/features/profile/ProfilePage'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { GuestRoute } from '@/components/auth/GuestRoute'
import { ProjectsPage } from '@/features/projects/ProjectsPage'
import { TasksPage } from '@/features/tasks/TasksPage'
import { KanbanPage } from '@/features/kanban/KanbanPage'
import { NotificationsPage } from '@/features/notifications/NotificationsPage'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { AnalyticsPage } from '@/features/analytics/AnalyticsPage'
import { SettingsPage } from '@/features/settings/SettingsPage'
import { LandingPage } from '@/features/landing/LandingPage'
import { CommandPalette } from '@/features/search/CommandPalette'
import { TeamPage } from '@/features/projects/TeamPage'
import { NotFoundPage } from '@/components/layout/NotFoundPage'
import { ProjectDetailsPage } from '@/features/projects/ProjectDetailsPage'
import { connectSocket, disconnectSocket } from '@/lib/socket'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
})


export default function App() {
  const accessToken = useAuthStore((state) => state.accessToken)

  useEffect(() => {
    api.post('/auth/refresh', {}).then((response) => {
      if (response.status === 204) {
        useAuthStore.getState().clearSession()
        return
      }
      useAuthStore.getState().setSession(response.data.data.accessToken, response.data.data.user)
    }).catch(() => {
      useAuthStore.getState().clearSession()
    })
  }, [])

  useEffect(() => {
    if (!accessToken) return
    const socket = connectSocket()
    socket?.on('notification:new', () => queryClient.invalidateQueries({ queryKey: ['notifications'] }))
    socket?.on('task:created', () => queryClient.invalidateQueries({ queryKey: ['tasks'] }))
    socket?.on('task:updated', () => queryClient.invalidateQueries({ queryKey: ['tasks'] }))
    socket?.on('task:moved', () => queryClient.invalidateQueries({ queryKey: ['tasks'] }))
    socket?.on('task:deleted', () => queryClient.invalidateQueries({ queryKey: ['tasks'] }))
    socket?.on('comment:added', () => queryClient.invalidateQueries({ queryKey: ['comments'] }))
    return () => disconnectSocket()
  }, [accessToken])

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <CommandPalette />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/settings" element={<ProtectedRoute><AppLayout><SettingsPage /></AppLayout></ProtectedRoute>} />
          <Route path="/login" element={<GuestRoute><AuthPage mode="login" /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><AuthPage mode="register" /></GuestRoute>} />
          <Route path="/forgot-password" element={<GuestRoute><AuthPage mode="forgot-password" /></GuestRoute>} />
          <Route path="/reset-password/:token" element={<GuestRoute><AuthPage mode="reset-password" /></GuestRoute>} />
          <Route path="/profile" element={<ProtectedRoute><AppLayout><ProfilePage /></AppLayout></ProtectedRoute>} />
          <Route path="/projects" element={<ProtectedRoute><AppLayout><ProjectsPage /></AppLayout></ProtectedRoute>} />
          <Route path="/projects/:id" element={<ProtectedRoute><AppLayout><ProjectDetailsPage /></AppLayout></ProtectedRoute>} />
          <Route path="/projects/:id/team" element={<ProtectedRoute><AppLayout><TeamPage /></AppLayout></ProtectedRoute>} />
          <Route path="/tasks/me" element={<ProtectedRoute><AppLayout><TasksPage /></AppLayout></ProtectedRoute>} />
          <Route path="/board/:projectId" element={<ProtectedRoute><AppLayout><KanbanPage /></AppLayout></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><AppLayout><NotificationsPage /></AppLayout></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><AppLayout><DashboardPage /></AppLayout></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute><AppLayout><AnalyticsPage /></AppLayout></ProtectedRoute>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
