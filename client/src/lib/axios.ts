import axios from 'axios'
import { useAuthStore } from '@/store/authStore'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api/v1',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let refreshPromise: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = axios.post(
      `${import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api/v1'}/auth/refresh`,
      {},
      { withCredentials: true },
    ).then(({ data }) => {
      if (!data?.data?.accessToken) {
        useAuthStore.getState().clearSession()
        return null
      }
      const payload = data.data as { accessToken: string }
      useAuthStore.getState().setSession(payload.accessToken, data.data.user)
      return payload.accessToken
    }).catch(() => {
      useAuthStore.getState().clearSession()
      return null
    }).finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config as typeof error.config & { _retry?: boolean }
    if (error.response?.status === 401 && !original._retry && !original.url?.endsWith('/auth/refresh')) {
      original._retry = true
      const token = await refreshAccessToken()
      if (token) {
        original.headers.Authorization = `Bearer ${token}`
        return api(original)
      }
    }
    return Promise.reject(error)
  },
)
