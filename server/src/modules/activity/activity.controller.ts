import type { Request, Response } from 'express'
import type { AuthenticatedRequest } from '../../middleware/auth.js'
import { Activity } from '../../models/Activity.js'
import { Project } from '../../models/Project.js'
import { success } from '../../utils/responses.js'
import { AppError } from '../../utils/AppError.js'

function param(req: Request, name: string): string {
  const value = req.params[name]
  return typeof value === 'string' ? value : ''
}

export async function projectActivities(req: Request, res: Response) {
  const projectId = param(req, 'id')
  const project = await Project.findById(projectId).lean()
  if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found')
  if (!project.members.some((member) => member.user.toString() === (req as AuthenticatedRequest).userId)) {
    throw new AppError(403, 'FORBIDDEN', 'You are not a project member')
  }
  const items = await Activity.find({ project: projectId }).populate('actor', 'name avatar').sort('-createdAt').limit(100).lean()
  success(res, 200, items)
}

export async function recent(req: Request, res: Response) {
  const projectIds = await Project.find({ 'members.user': (req as AuthenticatedRequest).userId }).distinct('_id')
  const items = await Activity.find({ project: { $in: projectIds } }).populate('actor', 'name avatar').sort('-createdAt').limit(20).lean()
  success(res, 200, items)
}
