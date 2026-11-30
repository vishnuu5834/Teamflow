import type { PropsWithChildren } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

export function GuestRoute({ children }: PropsWithChildren) {
  const status = useAuthStore((state) => state.status)
  return status === 'authenticated' ? <Navigate to="/dashboard" replace /> : children
}
