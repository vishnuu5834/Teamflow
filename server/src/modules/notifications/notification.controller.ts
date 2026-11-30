import type { Request, Response } from 'express'
import type { AuthenticatedRequest } from '../../middleware/auth.js'
import { success } from '../../utils/responses.js'
import * as service from './notification.service.js'

function param(req: Request, name: string): string {
  const value = req.params[name]
  return typeof value === 'string' ? value : ''
}

export async function list(req: Request, res: Response) {
  const unread = req.query.unread === 'true' ? true : req.query.unread === 'false' ? false : undefined
  const page = Number(req.query.page ?? 1)
  const limit = Math.min(Number(req.query.limit ?? 20), 100)
  const result = await service.listNotifications((req as AuthenticatedRequest).userId, unread, page, limit)
  success(res, 200, result.items, undefined, { page, limit, total: result.total })
}

export async function unreadCount(req: Request, res: Response) {
  success(res, 200, { count: await service.unreadCount((req as AuthenticatedRequest).userId) })
}

export async function markRead(req: Request, res: Response) {
  success(res, 200, await service.markRead((req as AuthenticatedRequest).userId, param(req, 'id')))
}

export async function markAllRead(req: Request, res: Response) {
  await service.markAllRead((req as AuthenticatedRequest).userId)
  success(res, 200, null, 'All notifications marked as read')
}
