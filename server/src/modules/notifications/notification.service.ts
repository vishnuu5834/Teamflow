import type { FilterQuery } from 'mongoose'
import { Notification } from '../../models/Notification.js'
import { AppError } from '../../utils/AppError.js'
import { emitToUser } from '../../sockets/socketService.js'

export async function createNotification(input: {
  recipient: string
  actorId?: string
  type: 'task_assigned' | 'project_invitation' | 'task_comment' | 'deadline_approaching' | 'task_status_changed'
  message: string
  entity?: { kind: string; id: string }
  project?: string
}) {
  if (input.actorId === input.recipient) return null
  const notification = await Notification.create(input)
  const payload = notification.toObject()
  emitToUser(input.recipient, 'notification:new', payload)
  return payload
}

export async function listNotifications(userId: string, unread: boolean | undefined, page: number, limit: number) {
  const filter: FilterQuery<typeof Notification> = { recipient: userId }
  if (unread !== undefined) filter.read = !unread
  const [items, total] = await Promise.all([
    Notification.find(filter).sort('-createdAt').skip((page - 1) * limit).limit(limit).lean(),
    Notification.countDocuments(filter),
  ])
  return { items, total, page, limit }
}

export async function unreadCount(userId: string) {
  return Notification.countDocuments({ recipient: userId, read: false })
}

export async function markRead(userId: string, notificationId: string) {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, recipient: userId },
    { read: true, readAt: new Date() },
    { new: true },
  )
  if (!notification) throw new AppError(404, 'NOTIFICATION_NOT_FOUND', 'Notification not found')
  return notification
}

export async function markAllRead(userId: string) {
  await Notification.updateMany({ recipient: userId, read: false }, { read: true, readAt: new Date() })
}
