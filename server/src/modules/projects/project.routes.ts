import { Router } from 'express'
import { requireAuth } from '../../middleware/auth.js'
import { requireProjectRole } from '../../middleware/projectRole.js'
import { validate } from '../../middleware/validate.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import * as controller from './project.controller.js'
import { createProjectSchema, invitationSchema, listProjectsSchema, memberRoleSchema, transferOwnershipSchema, updateProjectSchema } from './project.schema.js'
import * as taskController from '../tasks/task.controller.js'
import { createTaskSchema, listTasksSchema } from '../tasks/task.schema.js'

export const projectRouter = Router()

projectRouter.use(requireAuth)
projectRouter.get('/', validate(listProjectsSchema), asyncHandler(controller.list))
projectRouter.post('/', validate(createProjectSchema), asyncHandler(controller.create))
projectRouter.get('/:id', requireProjectRole('owner', 'admin', 'member'), asyncHandler(controller.get))
projectRouter.patch('/:id', validate(updateProjectSchema), requireProjectRole('owner', 'admin'), asyncHandler(controller.update))
projectRouter.delete('/:id', requireProjectRole('owner'), asyncHandler(controller.remove))
projectRouter.get('/:id/members', requireProjectRole('owner', 'admin', 'member'), asyncHandler(controller.get))
projectRouter.patch('/:id/members/:userId', validate(memberRoleSchema), requireProjectRole('owner'), asyncHandler(controller.setMemberRole))
projectRouter.delete('/:id/members/:userId', requireProjectRole('owner', 'admin'), asyncHandler(controller.removeMember))
projectRouter.post('/:id/transfer-ownership', validate(transferOwnershipSchema), requireProjectRole('owner'), asyncHandler(controller.transferOwnership))
projectRouter.post('/:id/invitations', validate(invitationSchema), requireProjectRole('owner', 'admin'), asyncHandler(controller.invite))
projectRouter.get('/:id/invitations', requireProjectRole('owner', 'admin'), asyncHandler(controller.pending))
projectRouter.get('/:id/tasks', validate(listTasksSchema), requireProjectRole('owner', 'admin', 'member'), asyncHandler(taskController.list))
projectRouter.post('/:id/tasks', validate(createTaskSchema), requireProjectRole('owner', 'admin', 'member'), asyncHandler(taskController.create))
