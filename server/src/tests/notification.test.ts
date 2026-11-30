import { describe, expect, it } from 'vitest'
import { findReminderTasks } from '../jobs/deadlineReminders.js'

describe('deadline reminder query', () => {
  it('matches unfinished undelivered tasks in the next 24 hours', () => {
    const now = new Date('2026-01-01T12:00:00.000Z')
    expect(findReminderTasks(now)).toEqual({
      status: { $ne: 'done' },
      reminderSentAt: null,
      dueDate: {
        $gte: now,
        $lte: new Date('2026-01-02T12:00:00.000Z'),
      },
    })
  })
})
