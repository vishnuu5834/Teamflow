import { Router } from 'express'
import { requireAuth, type AuthenticatedRequest } from '../../middleware/auth.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { success } from '../../utils/responses.js'
import { Project } from '../../models/Project.js'
import { Task } from '../../models/Task.js'

export const searchRouter = Router()
searchRouter.use(requireAuth)

searchRouter.get('/', asyncHandler(async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : ''
  if (!q) return success(res, 200, { projects: [], tasks: [] })
  const userId = (req as AuthenticatedRequest).userId
  const projects = await Project.find({
    'members.user': userId,
    $text: { $search: q },
  }).select('name key status').limit(8).lean()
  const projectIds = await Project.find({ 'members.user': userId }).distinct('_id')
  const tasks = await Task.find({
    project: { $in: projectIds },
    $text: { $search: q },
  }).select('title status project').limit(8).lean()
  success(res, 200, { projects, tasks })
}))
