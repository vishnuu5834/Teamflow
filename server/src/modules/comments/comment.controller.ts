import type { Request, Response } from 'express'
import type { AuthenticatedRequest } from '../../middleware/auth.js'
import { success } from '../../utils/responses.js'
import * as service from './comment.service.js'

function param(req: Request, name: string): string {
  const value = req.params[name]
  return typeof value === 'string' ? value : ''
}

export async function list(req: Request, res: Response) {
  success(res, 200, await service.listComments(param(req, 'id'), (req as AuthenticatedRequest).userId))
}

export async function create(req: Request, res: Response) {
  const result = await service.createComment(param(req, 'id'), (req as AuthenticatedRequest).userId, req.body.body)
  success(res, 201, result.comment, 'Comment added')
}

export async function update(req: Request, res: Response) {
  success(res, 200, await service.updateComment(param(req, 'id'), (req as AuthenticatedRequest).userId, req.body.body))
}

export async function remove(req: Request, res: Response) {
  await service.deleteComment(param(req, 'id'), (req as AuthenticatedRequest).userId)
  success(res, 200, null, 'Comment deleted')
}
