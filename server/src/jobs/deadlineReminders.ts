import cron from 'node-cron'
import { Task } from '../models/Task.js'
import { createNotification } from '../modules/notifications/notification.service.js'
import { emitToProject } from '../sockets/socketService.js'
import { logger } from '../utils/logger.js'

export function findReminderTasks(now: Date) {
  return {
    status: { $ne: 'done' },
    reminderSentAt: null,
    dueDate: { $gte: now, $lte: new Date(now.getTime() + 24 * 60 * 60 * 1000) },
  }
}

export function startDeadlineReminders(): void {
  cron.schedule('0 * * * *', async () => {
    const now = new Date()
    const tasks = await Task.find(findReminderTasks(now)).lean()
    for (const task of tasks) {
      if (task.assignee) {
        await createNotification({
          recipient: task.assignee.toString(),
          type: 'deadline_approaching',
          message: 'A task assigned to you is due within 24 hours',
          entity: { kind: 'task', id: task._id.toString() },
          project: task.project.toString(),
        })
      }
      await Task.updateOne({ _id: task._id, reminderSentAt: null }, { reminderSentAt: now })
      emitToProject(task.project.toString(), 'notification:new', { taskId: task._id.toString(), type: 'deadline_approaching' })
    }
    logger.info(`Deadline reminder pass completed for ${tasks.length} tasks`)
  })
}
