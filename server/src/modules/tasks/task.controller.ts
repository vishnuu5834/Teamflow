import type { Request, Response } from 'express'
import type { AuthenticatedRequest } from '../../middleware/auth.js'
import { success } from '../../utils/responses.js'
import * as service from './task.service.js'

function param(req: Request, name: string): string {
  const value = req.params[name]
  return typeof value === 'string' ? value : ''
}


export async function list(req: Request, res: Response) {
  const tasks = await service.listTasks(param(req, 'id'), req.query as unknown as {
    status?: string
    priority?: string
    assignee?: string
    search?: string
    sort: string
  })
  success(res, 200, tasks)
}

export async function create(req: Request, res: Response) {
  const result = await service.createTask(param(req, 'id'), (req as AuthenticatedRequest).userId, req.body)
  success(res, 201, result.task, `Task ${result.displayNumber} created`)
}

export async function get(req: Request, res: Response) {
  success(res, 200, await service.getTask(param(req, 'id'), (req as AuthenticatedRequest).userId))
}

export async function update(req: Request, res: Response) {
  success(res, 200, await service.updateTask(param(req, 'id'), (req as AuthenticatedRequest).userId, req.body))
}

export async function remove(req: Request, res: Response) {
  await service.deleteTask(param(req, 'id'), (req as AuthenticatedRequest).userId)
  success(res, 200, null, 'Task deleted')
}

export async function mine(req: Request, res: Response) {
  const tasks = await service.mineTasks((req as AuthenticatedRequest).userId, req.query as { status?: string; priority?: string; search?: string })
  success(res, 200, tasks)
}

export async function move(req: Request, res: Response) {
  const task = await service.moveTask(param(req, 'id'), (req as AuthenticatedRequest).userId, req.body.status, req.body.position)
  success(res, 200, task, 'Task moved')
}
