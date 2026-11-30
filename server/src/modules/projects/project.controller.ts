import type { Request, Response } from 'express'
import type { AuthenticatedRequest } from '../../middleware/auth.js'
import { success } from '../../utils/responses.js'
import * as service from './project.service.js'

function param(req: Request, name: string): string {
  const value = req.params[name]
  return typeof value === 'string' ? value : ''
}

export async function list(req: Request, res: Response) {
  const result = await service.listProjects((req as AuthenticatedRequest).userId, req.query as unknown as service.ProjectFilters)
  success(res, 200, result.items, undefined, {
    page: result ? Number(req.query.page ?? 1) : 1,
    limit: Number(req.query.limit ?? 20),
    total: result.total,
  })
}

export async function create(req: Request, res: Response) {
  const project = await service.createProject((req as AuthenticatedRequest).userId, req.body)
  success(res, 201, project, 'Project created')
}

export async function get(req: Request, res: Response) {
  success(res, 200, await service.getProject(param(req, 'id')))
}

export async function update(req: Request, res: Response) {
  success(res, 200, await service.updateProject(param(req, 'id'), (req as AuthenticatedRequest).userId, req.body))
}

export async function remove(req: Request, res: Response) {
  await service.deleteProject(param(req, 'id'))
  success(res, 200, null, 'Project deleted')
}

export async function setMemberRole(req: Request, res: Response) {
  const project = await service.setMemberRole(param(req, 'id'), param(req, 'userId'), req.body.role)
  success(res, 200, project, 'Member role updated')
}

export async function removeMember(req: Request, res: Response) {
  await service.removeMember(param(req, 'id'), (req as AuthenticatedRequest).userId, param(req, 'userId'))
  success(res, 200, null, 'Member removed')
}

export async function transferOwnership(req: Request, res: Response) {
  const project = await service.transferOwnership(param(req, 'id'), (req as AuthenticatedRequest).userId, req.body.userId)
  success(res, 200, project, 'Ownership transferred')
}

export async function invite(req: Request, res: Response) {
  const result = await service.createInvitation(param(req, 'id'), (req as AuthenticatedRequest).userId, req.body.email, req.body.role)
  success(res, 201, { id: result.invitation.id, status: result.invitation.status }, 'Invitation created')
}

export async function mine(req: Request, res: Response) {
  const user = await (await import('../../models/User.js')).User.findById((req as AuthenticatedRequest).userId).lean()
  if (!user) return success(res, 404, null, 'User not found')
  success(res, 200, await service.mineInvitations(user.email))
}

export async function accept(req: Request, res: Response) {
  success(res, 200, await service.acceptInvitation(param(req, 'token'), (req as AuthenticatedRequest).userId))
}

export async function decline(req: Request, res: Response) {
  await service.declineInvitation(param(req, 'id'), (req as AuthenticatedRequest).userId)
  success(res, 200, null, 'Invitation declined')
}

export async function pending(req: Request, res: Response) {
  success(res, 200, await service.projectInvitations(param(req, 'id')))
}
