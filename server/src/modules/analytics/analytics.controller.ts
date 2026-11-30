import type { Request, Response } from 'express'
import type { AuthenticatedRequest } from '../../middleware/auth.js'
import { success } from '../../utils/responses.js'
import * as service from './analytics.service.js'

export async function overview(req: Request, res: Response) {
  success(res, 200, await service.getOverview((req as AuthenticatedRequest).userId))
}

export async function project(req: Request, res: Response) {
  const value = req.params.id
  const id = typeof value === 'string' ? value : ''
  success(res, 200, await service.getProjectAnalytics(id, (req as AuthenticatedRequest).userId))
}
