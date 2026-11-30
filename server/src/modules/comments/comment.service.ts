import { Comment } from '../../models/Comment.js'
import { Task } from '../../models/Task.js'
import { Project } from '../../models/Project.js'
import { Activity } from '../../models/Activity.js'
import { AppError } from '../../utils/AppError.js'
import { createNotification } from '../notifications/notification.service.js'
import { emitToProject } from '../../sockets/socketService.js'

async function getTaskWithMembership(taskId: string, userId: string) {
  const task = await Task.findById(taskId).lean()
  if (!task) throw new AppError(404, 'TASK_NOT_FOUND', 'Task not found')
  const project = await Project.findById(task.project).lean()
  if (!project?.members.some((member) => member.user.toString() === userId)) {
    throw new AppError(403, 'FORBIDDEN', 'You are not a project member')
  }
  return { task, project }
}

export async function listComments(taskId: string, userId: string) {
  await getTaskWithMembership(taskId, userId)
  return Comment.find({ task: taskId })
    .populate('author', 'name avatar')
    .sort('createdAt')
    .lean()
}

export async function createComment(taskId: string, userId: string, body: string) {
  const { task, project } = await getTaskWithMembership(taskId, userId)
  const comment = await Comment.create({
    task: taskId,
    project: task.project,
    author: userId,
    body,
  })
  await Activity.create({
    project: task.project,
    task: taskId,
    actor: userId,
    action: 'comment_added',
    meta: { commentId: comment.id },
  })
  emitToProject(task.project.toString(), 'comment:added', comment.toObject())
  if (task.assignee && task.assignee.toString() !== userId) {
    await createNotification({
      recipient: task.assignee.toString(),
      actorId: userId,
      type: 'task_comment',
      message: 'A new comment was added to an assigned task',
      entity: { kind: 'task', id: taskId },
      project: task.project.toString(),
    })
  }
  return { comment, project }
}

export async function updateComment(commentId: string, userId: string, body: string) {
  const comment = await Comment.findById(commentId)
  if (!comment) throw new AppError(404, 'COMMENT_NOT_FOUND', 'Comment not found')
  if (comment.author.toString() !== userId) throw new AppError(403, 'FORBIDDEN', 'You can only edit your own comment')
  comment.body = body
  comment.editedAt = new Date()
  await comment.save()
  return comment
}

export async function deleteComment(commentId: string, userId: string) {
  const comment = await Comment.findById(commentId)
  if (!comment) throw new AppError(404, 'COMMENT_NOT_FOUND', 'Comment not found')
  const project = await Project.findById(comment.project).lean()
  if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found')
  const membership = project.members.find((member) => member.user.toString() === userId)
  if (!membership) throw new AppError(403, 'FORBIDDEN', 'You are not a project member')
  const privileged = membership.role === 'owner' || membership.role === 'admin'
  if (!privileged && comment.author.toString() !== userId) {
    throw new AppError(403, 'FORBIDDEN', 'You can only delete your own comment')
  }
  await comment.deleteOne()
  return comment
}
