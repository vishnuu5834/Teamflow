import { io, type Socket } from 'socket.io-client'
import { useAuthStore } from '@/store/authStore'

let socket: Socket | null = null

export function connectSocket(): Socket | null {
  const token = useAuthStore.getState().accessToken
  if (!token) return null
  if (socket?.connected) return socket
  const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api/v1'
  const socketUrl = import.meta.env.VITE_SOCKET_URL ?? new URL(apiUrl).origin
  socket = io(socketUrl, {
    auth: { token },
    transports: ['websocket'],
  })
  return socket
}

export function disconnectSocket(): void {
  socket?.disconnect()
  socket = null
}
