import { Task } from '../../models/Task.js'
import { Project } from '../../models/Project.js'
import { AppError } from '../../utils/AppError.js'
import { Activity } from '../../models/Activity.js'
import { createNotification } from '../notifications/notification.service.js'
import { emitToProject } from '../../sockets/socketService.js'
import { Comment } from '../../models/Comment.js'
import { v2 as cloudinary } from 'cloudinary'
import { env } from '../../config/env.js'

interface CreateTaskInput {
  title: string
  description: string
  assignee: string | null | undefined
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'todo' | 'in_progress' | 'in_review' | 'done'
  dueDate?: Date | null
  tags: string[]
}

async function validateAssignee(projectId: string, assignee: string | null | undefined) {
  if (!assignee) return
  const project = await Project.findById(projectId).lean()
  if (!project?.members.some((member) => member.user.toString() === assignee)) {
    throw new AppError(400, 'INVALID_ASSIGNEE', 'Assignee must be a project member')
  }
}

export async function listTasks(projectId: string, query: {
  status?: string
  priority?: string
  assignee?: string
  search?: string
  sort: string
}) {
  const filter: Record<string, unknown> = { project: projectId }
  if (query.status) filter.status = query.status
  if (query.priority) filter.priority = query.priority
  if (query.assignee) filter.assignee = query.assignee
  if (query.search) filter.$text = { $search: query.search }
  return Task.find(filter).sort(query.sort).populate('assignee reporter', 'name email avatar').lean()
}

export async function createTask(projectId: string, reporterId: string, input: CreateTaskInput) {
  await validateAssignee(projectId, input.assignee)
  const highest = await Task.findOne({ project: projectId }).sort('-taskNumber').select('taskNumber').lean()
  const project = await Project.findById(projectId).select('key').lean()
  if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found')
  const taskNumber = (highest?.taskNumber ?? 0) + 1
  const lastInStatus = await Task.findOne({ project: projectId, status: input.status }).sort('-position').select('position').lean()
  const task = await Task.create({
    ...input,
    project: projectId,
    reporter: reporterId,
    taskNumber,
    position: (lastInStatus?.position ?? 0) + 65536,
    completedAt: input.status === 'done' ? new Date() : null,
  })
  if (task.assignee && task.assignee.toString() !== reporterId) {
    await createNotification({
      recipient: task.assignee.toString(),
      actorId: reporterId,
      type: 'task_assigned',
      message: 'You were assigned to a task',
      entity: { kind: 'task', id: task.id },
      project: projectId,
    })
  }
  emitToProject(projectId, 'task:created', task.toObject())
  await Activity.create({
    project: projectId,
    task: task._id,
    actor: reporterId,
    action: 'task_created',
    meta: { title: task.title },
  })
  return { task, displayNumber: `${project.key}-${taskNumber}` }
}

export async function getTask(taskId: string, userId: string) {
  const task = await Task.findById(taskId).populate('project assignee reporter', 'name key email avatar').lean()
  if (!task) throw new AppError(404, 'TASK_NOT_FOUND', 'Task not found')
  const project = await Project.findById(task.project).lean()
  if (!project?.members.some((member) => member.user.toString() === userId)) {
    throw new AppError(403, 'FORBIDDEN', 'You are not a project member')
  }
  return task
}

export async function updateTask(taskId: string, actorId: string, input: Record<string, unknown>) {
  const task = await Task.findById(taskId)
  if (!task) throw new AppError(404, 'TASK_NOT_FOUND', 'Task not found')
  const project = await Project.findById(task.project).lean()
  if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found')
  const membership = project.members.find((member) => member.user.toString() === actorId)
  if (!membership) throw new AppError(403, 'FORBIDDEN', 'You are not a project member')
  const role = membership.role as 'owner' | 'admin' | 'member'
  const ownsTask = task.reporter.toString() === actorId || task.assignee?.toString() === actorId
  if (role === 'member') {
    if (!ownsTask) throw new AppError(403, 'FORBIDDEN', 'Members can only edit tasks they created or are assigned to')
    if (task.assignee?.toString() === actorId && task.reporter.toString() !== actorId) {
      const allowed = Object.keys(input).every((key) => key === 'status' || key === 'priority')
      if (!allowed) throw new AppError(403, 'FORBIDDEN', 'Assigned members may only change status or priority')
    }
  }
  await validateAssignee(task.project.toString(), typeof input.assignee === 'string' ? input.assignee : null)
  if (input.status === 'done') task.completedAt = task.completedAt ?? new Date()
  if (input.status && input.status !== 'done') task.completedAt = null
  Object.assign(task, input)
  await task.save()
  await Activity.create({
    project: task.project,
    task: task._id,
    actor: actorId,
    action: 'task_status_changed',
    meta: input,
  })
  emitToProject(task.project.toString(), 'task:updated', task.toObject())
  return task
}

export async function deleteTask(taskId: string, actorId: string) {
  const task = await Task.findById(taskId)
  if (!task) throw new AppError(404, 'TASK_NOT_FOUND', 'Task not found')
  const project = await Project.findById(task.project).lean()
  if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found')
  const membership = project.members.find((member) => member.user.toString() === actorId)
  if (!membership) throw new AppError(403, 'FORBIDDEN', 'You are not a project member')
  const role = membership.role as 'owner' | 'admin' | 'member'
  if (role === 'member' && task.reporter.toString() !== actorId && task.assignee?.toString() !== actorId) {
    throw new AppError(403, 'FORBIDDEN', 'Members can only delete tasks they created or are assigned to')
  }
  await task.deleteOne()
  await Comment.deleteMany({ task: taskId })
  if (env.CLOUDINARY_CLOUD_NAME && task.attachments.length > 0) {
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
    })
    await cloudinary.api.delete_resources(task.attachments.map((attachment) => attachment.publicId))
  }
  emitToProject(task.project.toString(), 'task:deleted', { id: task.id })
  return task
}

export async function mineTasks(userId: string, filters: { status?: string; priority?: string; search?: string }) {
  const filter: Record<string, unknown> = { assignee: userId }
  if (filters.status) filter.status = filters.status
  if (filters.priority) filter.priority = filters.priority
  if (filters.search) filter.$text = { $search: filters.search }
  return Task.find(filter).populate('project', 'name key').sort('-dueDate').lean()
}

export async function moveTask(taskId: string, actorId: string, status: 'todo' | 'in_progress' | 'in_review' | 'done', position: number) {
  const task = await Task.findById(taskId)
  if (!task) throw new AppError(404, 'TASK_NOT_FOUND', 'Task not found')
  const project = await Project.findById(task.project).lean()
  if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found')
  if (!project.members.some((member) => member.user.toString() === actorId)) {
    throw new AppError(403, 'FORBIDDEN', 'You are not a project member')
  }

  const previousStatus = task.status
  const column = await Task.find({ project: task.project, status, _id: { $ne: task._id } })
    .sort('position')
    .lean()
  const clampedIndex = Math.min(Math.max(position, 0), column.length)
  const before = column[clampedIndex - 1]
  const after = column[clampedIndex]

  let nextPosition: number
  if (!before && !after) nextPosition = 65536
  else if (!before) nextPosition = after ? after.position / 2 : 65536
  else if (!after) nextPosition = before.position + 65536
  else nextPosition = (before.position + after.position) / 2

  if (
    !Number.isFinite(nextPosition) ||
    (before && nextPosition - before.position < 0.5) ||
    (after && after.position - nextPosition < 0.5)
  ) {
    const reindexed = await Task.find({ project: task.project, status, _id: { $ne: task._id } })
      .sort('position')
      .lean()
    const adjusted = [...reindexed]
    adjusted.splice(clampedIndex, 0, task.toObject())
    await Promise.all(adjusted.map((item, index) => Task.updateOne({ _id: item._id }, { position: (index + 1) * 65536 })))
    nextPosition = (clampedIndex + 1) * 65536
  }

  task.status = status
  task.position = nextPosition
  task.completedAt = status === 'done' ? task.completedAt ?? new Date() : null
  await task.save()

  await Activity.create({
    project: task.project,
    task: task._id,
    actor: actorId,
    action: 'task_status_changed',
    meta: { from: previousStatus, to: status, position: nextPosition },
  })
  emitToProject(task.project.toString(), 'task:moved', task.toObject())
  if (task.assignee && task.assignee.toString() !== actorId && previousStatus !== status) {
    await createNotification({
      recipient: task.assignee.toString(),
      actorId,
      type: 'task_status_changed',
      message: `Task status changed to ${status}`,
      entity: { kind: 'task', id: task.id },
      project: task.project.toString(),
    })
  }
  return task
}
