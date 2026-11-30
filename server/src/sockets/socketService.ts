import type { Server as HttpServer } from 'node:http'
import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { Project } from '../models/Project.js'

let io: Server | null = null

export function initializeSockets(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    cors: { origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()), credentials: true },
  })
  io.use((socket, next) => {
    const token = socket.handshake.auth.token
    if (typeof token !== 'string') return next(new Error('Authentication required'))
    try {
      const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as jwt.JwtPayload
      if (!payload.sub) return next(new Error('Invalid access token'))
      socket.data.userId = payload.sub
      return next()
    } catch {
      return next(new Error('Invalid access token'))
    }
  })
  io.on('connection', (socket) => {
    socket.join(`user:${socket.data.userId as string}`)
  })
  return io
}

export async function joinProjectRooms(socketId: string, userId: string): Promise<void> {
  const socket = io?.sockets.sockets.get(socketId)
  if (!socket) return
  const projects = await Project.find({ 'members.user': userId }).select('_id').lean()
  for (const project of projects) socket.join(`project:${project._id.toString()}`)
}

export function emitToUser(userId: string, event: string, payload: unknown): void {
  io?.to(`user:${userId}`).emit(event, payload)
}

export function emitToProject(projectId: string, event: string, payload: unknown): void {
  io?.to(`project:${projectId}`).emit(event, payload)
}
