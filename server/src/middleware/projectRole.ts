import type { NextFunction, Request, Response } from 'express'
import type { AuthenticatedRequest } from './auth.js'
import { AppError } from '../utils/AppError.js'
import { Project } from '../models/Project.js'

export type ProjectRole = 'owner' | 'admin' | 'member'

export function requireProjectRole(...allowed: ProjectRole[]) {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      const projectId = req.params.id ?? req.params.projectId
      const project = await Project.findById(projectId).lean()
      if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found')
      const userId = (req as AuthenticatedRequest).userId
      const member = project.members.find((entry) => entry.user.toString() === userId)
      if (!member) throw new AppError(403, 'FORBIDDEN', 'You are not a member of this project')
      if (!allowed.includes(member.role as ProjectRole)) {
        throw new AppError(403, 'FORBIDDEN', 'You do not have permission for this action')
      }
      ;(req as Request & { projectRole: ProjectRole }).projectRole = member.role as ProjectRole
      next()
    } catch (error) {
      next(error)
    }
  }
}
