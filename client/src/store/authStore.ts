import { create } from 'zustand'

export interface AuthUser {
  id: string
  name: string
  email: string
  avatar: { url: string; publicId: string }
  jobTitle: string
  bio: string
  theme: 'light' | 'dark' | 'system'
}

interface AuthState {
  accessToken: string | null
  user: AuthUser | null
  status: 'loading' | 'authenticated' | 'guest'
  setSession: (accessToken: string, user: AuthUser) => void
  clearSession: () => void
  setStatus: (status: AuthState['status']) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  status: 'loading',
  setSession: (accessToken, user) => set({ accessToken, user, status: 'authenticated' }),
  clearSession: () => set({ accessToken: null, user: null, status: 'guest' }),
  setStatus: (status) => set({ status }),
}))
