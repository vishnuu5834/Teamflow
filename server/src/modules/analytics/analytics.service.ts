import { Types } from 'mongoose'
import { Project } from '../../models/Project.js'
import { Task } from '../../models/Task.js'
import { Activity } from '../../models/Activity.js'
import { AppError } from '../../utils/AppError.js'

export async function getUserProjectIds(userId: string) {
  return Project.find({ 'members.user': userId }).distinct('_id')
}

export async function getOverview(userId: string) {
  const projectIds = await getUserProjectIds(userId)
  const [projects, status, priority, assigned, overdue, recentActivity, upcoming] = await Promise.all([
    Project.aggregate([
      { $match: { _id: { $in: projectIds } } },
      { $group: { _id: null, total: { $sum: 1 }, active: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } }, completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } } } },
    ]),
    Task.aggregate([
      { $match: { project: { $in: projectIds } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Task.aggregate([
      { $match: { project: { $in: projectIds } } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),
    Task.aggregate([
      { $match: { assignee: new Types.ObjectId(userId), status: { $ne: 'done' } } },
      { $count: 'count' },
    ]),
    Task.countDocuments({ project: { $in: projectIds }, status: { $ne: 'done' }, dueDate: { $lt: new Date() } }),
    Activity.find({ project: { $in: projectIds } }).populate('actor', 'name avatar').sort('-createdAt').limit(10).lean(),
    Task.find({ project: { $in: projectIds }, status: { $ne: 'done' }, dueDate: { $gte: new Date(), $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) } }).populate('assignee', 'name avatar').sort('dueDate').limit(10).lean(),
  ])

  return {
    projects: projects[0] ?? { total: 0, active: 0, completed: 0 },
    tasksByStatus: status,
    tasksByPriority: priority,
    assignedPending: assigned[0]?.count ?? 0,
    overdue,
    recentActivity,
    upcomingDeadlines: upcoming,
  }
}

export async function getProjectAnalytics(projectId: string, userId: string) {
  const project = await Project.findById(projectId).lean()
  if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found')
  if (!project.members.some((member) => member.user.toString() === userId)) {
    throw new AppError(403, 'FORBIDDEN', 'You are not a project member')
  }
  const projectObjectId = new Types.ObjectId(projectId)
  const [completion, status, priority, completed, overdue, distribution, weekly] = await Promise.all([
    Task.aggregate([
      { $match: { project: projectObjectId } },
      { $group: { _id: null, total: { $sum: 1 }, done: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } } } },
      { $project: { _id: 0, total: 1, done: 1, percentage: { $cond: [{ $eq: ['$total', 0] }, 0, { $multiply: [{ $divide: ['$done', '$total'] }, 100] }] } } },
    ]),
    Task.aggregate([{ $match: { project: projectObjectId } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Task.aggregate([{ $match: { project: projectObjectId } }, { $group: { _id: '$priority', count: { $sum: 1 } } }]),
    Task.aggregate([{ $match: { project: projectObjectId, status: 'done' } }, { $count: 'count' }]),
    Task.countDocuments({ project: projectObjectId, status: { $ne: 'done' }, dueDate: { $lt: new Date() } }),
    Task.aggregate([
      { $match: { project: projectObjectId, assignee: { $ne: null } } },
      { $group: { _id: '$assignee', count: { $sum: 1 } } },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'member' } },
      { $unwind: '$member' },
      { $project: { _id: 0, userId: '$_id', name: '$member.name', count: 1 } },
    ]),
    Activity.aggregate([
      { $match: { project: projectObjectId, createdAt: { $gte: new Date(Date.now() - 56 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dateTrunc: { date: '$createdAt', unit: 'week' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, week: '$_id', count: 1 } },
    ]),
  ])
  return {
    completion: completion[0] ?? { total: 0, done: 0, percentage: 0 },
    tasksByStatus: status,
    tasksByPriority: priority,
    completed: completed[0]?.count ?? 0,
    pending: (completion[0]?.total ?? 0) - (completed[0]?.count ?? 0),
    overdue,
    memberDistribution: distribution,
    weeklyActivity: weekly,
  }
}
