import crypto from 'node:crypto'
import { Project } from '../../models/Project.js'
import { Invitation } from '../../models/Invitation.js'
import { Activity } from '../../models/Activity.js'
import { Notification } from '../../models/Notification.js'
import { User } from '../../models/User.js'
import { AppError } from '../../utils/AppError.js'
import { Task } from '../../models/Task.js'
import { Comment } from '../../models/Comment.js'
import { v2 as cloudinary } from 'cloudinary'
import { env } from '../../config/env.js'

export interface ProjectFilters {
  search?: string
  status?: 'active' | 'completed' | 'archived'
  page: number
  limit: number
  sort: string
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export async function listProjects(userId: string, filters: ProjectFilters) {
  const query: Record<string, unknown> = { 'members.user': userId }
  if (filters.status) query.status = filters.status
  if (filters.search) query.$text = { $search: filters.search }
  const [items, total] = await Promise.all([
    Project.find(query).sort(filters.sort).skip((filters.page - 1) * filters.limit).limit(filters.limit).lean(),
    Project.countDocuments(query),
  ])
  return { items, total }
}

export async function createProject(userId: string, input: {
  name: string
  description?: string
  status?: 'active' | 'completed' | 'archived'
  startDate?: Date
  deadline?: Date
  color?: string
  key: string
}) {
  const project = await Project.create({
    ...input,
    owner: userId,
    members: [{ user: userId, role: 'owner', joinedAt: new Date() }],
  })
  await Activity.create({ project: project._id, actor: userId, action: 'project_created', meta: { name: project.name } })
  return project
}

export async function getProject(projectId: string) {
  const project = await Project.findById(projectId).populate('owner members.user', 'name email avatar jobTitle').lean()
  if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found')
  return project
}

export async function updateProject(projectId: string, actorId: string, input: Record<string, unknown>) {
  const project = await Project.findByIdAndUpdate(projectId, input, { new: true, runValidators: true })
  if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found')
  await Activity.create({ project: project._id, actor: actorId, action: 'project_updated', meta: input })
  return project
}

export async function deleteProject(projectId: string) {
  const tasks = await Task.find({ project: projectId }).select('attachments').lean()
  const publicIds = tasks.flatMap((task) => task.attachments.map((attachment) => attachment.publicId))
  if (env.CLOUDINARY_CLOUD_NAME && publicIds.length > 0) {
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
    })
    await cloudinary.api.delete_resources(publicIds)
  }
  await Promise.all([
    Project.findByIdAndDelete(projectId),
    Invitation.deleteMany({ project: projectId }),
    Activity.deleteMany({ project: projectId }),
    Comment.deleteMany({ project: projectId }),
    Task.deleteMany({ project: projectId }),
    Notification.deleteMany({ project: projectId }),
  ])
}

export async function setMemberRole(projectId: string, userId: string, role: 'admin' | 'member') {
  const project = await Project.findById(projectId)
  if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found')
  const member = project.members.find((entry) => entry.user.toString() === userId)
  if (!member) throw new AppError(404, 'MEMBER_NOT_FOUND', 'Project member not found')
  if (member.role === 'owner') throw new AppError(403, 'FORBIDDEN', 'Owner role cannot be changed here')
  member.role = role
  await project.save()
  return project
}

export async function removeMember(projectId: string, actorId: string, userId: string) {
  const project = await Project.findById(projectId)
  if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found')
  const member = project.members.find((entry) => entry.user.toString() === userId)
  if (!member) throw new AppError(404, 'MEMBER_NOT_FOUND', 'Project member not found')
  if (member.role === 'owner') throw new AppError(403, 'FORBIDDEN', 'Owner cannot be removed')
  const actor = project.members.find((entry) => entry.user.toString() === actorId)
  if (actor?.role === 'admin' && member.role === 'admin') {
    throw new AppError(403, 'FORBIDDEN', 'Admins cannot remove other admins')
  }
  const memberIndex = project.members.findIndex((entry) => entry.user.toString() === userId)
  project.members.splice(memberIndex, 1)
  await project.save()
  await Task.updateMany(
    { project: projectId, assignee: userId },
    { $set: { assignee: null } },
  )
  await Activity.create({ project: project._id, actor: actorId, action: 'member_removed', meta: { userId } })
}

export async function transferOwnership(projectId: string, actorId: string, newOwnerId: string) {
  const project = await Project.findById(projectId)
  if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found')
  const member = project.members.find((entry) => entry.user.toString() === newOwnerId)
  if (!member) throw new AppError(404, 'MEMBER_NOT_FOUND', 'New owner must be a project member')
  const oldOwner = project.members.find((entry) => entry.user.toString() === actorId)
  if (oldOwner) oldOwner.role = 'admin'
  member.role = 'owner'
  project.owner = member.user
  await project.save()
  await Activity.create({ project: project._id, actor: actorId, action: 'member_added', meta: { userId: newOwnerId, role: 'owner' } })
  return project
}

export async function createInvitation(projectId: string, actorId: string, email: string, role: 'admin' | 'member') {
  const token = crypto.randomBytes(32).toString('hex')
  const invitation = await Invitation.create({
    project: projectId,
    invitedBy: actorId,
    email,
    role,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  })
  const user = await User.findOne({ email })
  if (user) {
    await Notification.create({
      recipient: user._id,
      type: 'project_invitation',
      message: 'You were invited to join a project',
      entity: { kind: 'invitation', id: invitation.id },
      project: projectId,
    })
  }
  return { invitation, token }
}

export async function mineInvitations(userEmail: string) {
  return Invitation.find({ email: userEmail, status: 'pending', expiresAt: { $gt: new Date() } })
    .populate('project', 'name key')
    .lean()
}

export async function acceptInvitation(token: string, userId: string) {
  const invitation = await Invitation.findOne({
    tokenHash: hashToken(token),
    status: 'pending',
    expiresAt: { $gt: new Date() },
  }).select('+tokenHash')
  if (!invitation) throw new AppError(404, 'INVITATION_NOT_FOUND', 'Invitation is invalid or expired')
  const user = await User.findById(userId)
  if (!user || user.email !== invitation.email) {
    throw new AppError(403, 'FORBIDDEN', 'Invitation belongs to a different email')
  }
  const project = await Project.findById(invitation.project)
  if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found')
  if (!project.members.some((entry) => entry.user.toString() === userId)) {
    project.members.push({ user: user._id, role: invitation.role, joinedAt: new Date() })
    await project.save()
  }
  invitation.status = 'accepted'
  await invitation.save()
  await Activity.create({ project: project._id, actor: userId, action: 'member_added', meta: { role: invitation.role } })
  return project
}

export async function declineInvitation(invitationId: string, userId: string) {
  const invitation = await Invitation.findById(invitationId)
  if (!invitation) throw new AppError(404, 'INVITATION_NOT_FOUND', 'Invitation not found')
  const user = await User.findById(userId)
  if (!user || user.email !== invitation.email) throw new AppError(403, 'FORBIDDEN', 'Invitation belongs to a different email')
  invitation.status = 'declined'
  await invitation.save()
}

export async function projectInvitations(projectId: string) {
  return Invitation.find({ project: projectId, status: 'pending', expiresAt: { $gt: new Date() } })
    .select('email role expiresAt status')
    .sort('-createdAt')
    .lean()
}
