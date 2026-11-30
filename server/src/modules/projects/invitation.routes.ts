import { Router } from 'express'
import { requireAuth } from '../../middleware/auth.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import * as controller from './project.controller.js'

export const invitationRouter = Router()
invitationRouter.use(requireAuth)
invitationRouter.get('/mine', asyncHandler(controller.mine))
invitationRouter.post('/:token/accept', asyncHandler(controller.accept))
invitationRouter.post('/:id/decline', asyncHandler(controller.decline))
