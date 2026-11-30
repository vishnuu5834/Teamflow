import http from 'node:http'
import { app } from './app.js'
import { env } from './config/env.js'
import { connectDatabase, disconnectDatabase } from './config/database.js'
import { logger } from './utils/logger.js'
import { initializeSockets, joinProjectRooms } from './sockets/socketService.js'
import { startDeadlineReminders } from './jobs/deadlineReminders.js'

async function start(): Promise<void> {
  await connectDatabase(env.MONGODB_URI)
  const server = http.createServer(app)
  const io = initializeSockets(server)
  io.on('connection', (socket) => {
    void joinProjectRooms(socket.id, socket.data.userId as string)
  })
  startDeadlineReminders()
  server.listen(env.PORT, () => logger.info(`Server listening on port ${env.PORT}`))

  const shutdown = (signal: string) => {
    logger.info(`Received ${signal}; shutting down`)
    server.close(() => {
      void disconnectDatabase().finally(() => process.exit(0))
    })
  }

  process.once('SIGTERM', () => shutdown('SIGTERM'))
  process.once('SIGINT', () => shutdown('SIGINT'))
}

void start().catch((error: unknown) => {
  logger.error('Failed to start server', error instanceof Error ? error.message : error)
  process.exit(1)
})
