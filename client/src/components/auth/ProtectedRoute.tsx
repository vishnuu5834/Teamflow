import type { PropsWithChildren } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

export function ProtectedRoute({ children }: PropsWithChildren) {
  const status = useAuthStore((state) => state.status)
  if (status === 'loading') return <div role="status">Loading session...</div>
  return status === 'authenticated' ? children : <Navigate to="/login" replace />
}
