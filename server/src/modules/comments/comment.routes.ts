import { Router } from 'express'
import { requireAuth } from '../../middleware/auth.js'
import { validate } from '../../middleware/validate.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import * as controller from './comment.controller.js'
import { commentSchema, listCommentSchema, updateCommentSchema } from './comment.schema.js'

export const commentRouter = Router()
commentRouter.use(requireAuth)
commentRouter.get('/tasks/:id/comments', validate(listCommentSchema), asyncHandler(controller.list))
commentRouter.post('/tasks/:id/comments', validate(commentSchema), asyncHandler(controller.create))
commentRouter.patch('/comments/:id', validate(updateCommentSchema), asyncHandler(controller.update))
commentRouter.delete('/comments/:id', asyncHandler(controller.remove))
