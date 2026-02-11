'use client'

import { useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import {
  ArrowLeft, Briefcase, CheckSquare, Calendar,
  User, Target, Clock, Flag, Lock, Shield, DollarSign
} from 'lucide-react'
import { format } from 'date-fns'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface Task {
  id: number
  name: string
  state: string
  stage_name: string | null
  priority: number
  date_deadline: string | null
  date_assign: string | null
  planned_hours: number | null
  effective_hours: number
  progress: number
  description: string | null
  assignee_name: string | null
  parent_task_name: string | null
  subtask_count: number
}

interface Milestone {
  id: number
  name: string
  deadline: string | null
  is_reached: number
}

interface Project {
  id: number
  name: string
  description: string | null
  active: number
  partner_name: string | null
  manager_name: string | null
  stage_name: string | null
  date: string | null
  date_start: string | null
  date_end: string | null
  account_name: string | null
  color: number | null
  privacy_visibility: string | null
  allow_timesheets: number
  allow_milestones: number
  analytic_account_balance: number | null
  milestones?: Milestone[]
}

export default function ProjectDetailPage() {
  const params = useParams()
  const id = params?.id

  const { data: project, isLoading: projectLoading } = useQuery<Project>({
    queryKey: ['project', id],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/projects/${id}`)
      if (!res.ok) throw new Error('Failed to fetch project')
      return res.json()
    },
    enabled: !!id
  })

  const { data: tasksResponse, isLoading: tasksLoading } = useQuery({
    queryKey: ['project-tasks', id],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/projects/${id}/tasks?limit=200`)
      if (!res.ok) throw new Error('Failed to fetch tasks')
      return res.json()
    },
    enabled: !!id
  })

  const tasks: Task[] = tasksResponse?.data || []

  if (projectLoading) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <Skeleton className="h-48 w-full mb-6" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Project not found</p>
        <Link href="/projects">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Projects
          </Button>
        </Link>
      </div>
    )
  }

  const tasksByStage = tasks.reduce((acc: any, task) => {
    const stage = task.stage_name || 'No Stage'
    if (!acc[stage]) acc[stage] = []
    acc[stage].push(task)
    return acc
  }, {})

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Back Button */}
      <Link href="/projects">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Projects
        </Button>
      </Link>

      {/* Project Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Briefcase className="h-8 w-8 text-[#714B67]" />
                <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
              </div>
              {project.description && (
                <div
                  className="text-gray-600 mb-3 prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: project.description }}
                />
              )}
              <div className="flex flex-wrap gap-2 mb-4">
                {project.stage_name && (
                  <Badge variant="secondary">{project.stage_name}</Badge>
                )}
                {project.privacy_visibility && (
                  <Badge variant="outline">
                    <Shield className="h-3 w-3 mr-1" />
                    {project.privacy_visibility.replace(/_/g, ' ')}
                  </Badge>
                )}
                {project.allow_timesheets === 1 && (
                  <Badge variant="outline" className="bg-green-50 text-green-700">
                    <Clock className="h-3 w-3 mr-1" />
                    Timesheets
                  </Badge>
                )}
                {project.allow_milestones === 1 && (
                  <Badge variant="outline" className="bg-blue-50 text-blue-700">
                    <Flag className="h-3 w-3 mr-1" />
                    Milestones
                  </Badge>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-sm">
                {project.partner_name && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <User className="h-4 w-4 text-[#714B67]" />
                    <span className="font-medium">Partner:</span>
                    <span>{project.partner_name}</span>
                  </div>
                )}
                {project.manager_name && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <User className="h-4 w-4 text-[#714B67]" />
                    <span className="font-medium">Manager:</span>
                    <span>{project.manager_name}</span>
                  </div>
                )}
                {project.date_start && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <Calendar className="h-4 w-4 text-[#714B67]" />
                    <span className="font-medium">Started:</span>
                    <span>{format(new Date(project.date_start), 'MMM d, yyyy')}</span>
                  </div>
                )}
                {project.date_end && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <Calendar className="h-4 w-4 text-[#714B67]" />
                    <span className="font-medium">End Date:</span>
                    <span>{format(new Date(project.date_end), 'MMM d, yyyy')}</span>
                  </div>
                )}
                {project.analytic_account_balance != null && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <DollarSign className="h-4 w-4 text-[#714B67]" />
                    <span className="font-medium">Balance:</span>
                    <span className={project.analytic_account_balance < 0 ? 'text-red-600 font-bold' : 'font-medium'}>
                      ${project.analytic_account_balance.toFixed(2)}
                    </span>
                  </div>
                )}
              </div>
            </div>
            {!project.active && (
              <Badge variant="outline" className="bg-gray-100">Archived</Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Task Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Tasks</p>
                <p className="text-2xl font-bold text-[#714B67]">{tasks.length}</p>
              </div>
              <CheckSquare className="h-8 w-8 text-gray-300" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">In Progress</p>
                <p className="text-2xl font-bold text-blue-600">
                  {tasks.filter(t => t.state?.includes('in_progress')).length}
                </p>
              </div>
              <Target className="h-8 w-8 text-gray-300" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Planned Hours</p>
                <p className="text-2xl font-bold text-orange-600">
                  {tasks.reduce((sum, t) => sum + (t.planned_hours || 0), 0).toFixed(1)}h
                </p>
              </div>
              <Clock className="h-8 w-8 text-gray-300" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Actual Hours</p>
                <p className="text-2xl font-bold text-green-600">
                  {tasks.reduce((sum, t) => sum + (t.effective_hours || 0), 0).toFixed(1)}h
                </p>
              </div>
              <Clock className="h-8 w-8 text-gray-300" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Milestones */}
      {project.milestones && project.milestones.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flag className="h-5 w-5" />
              Milestones ({project.milestones.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {project.milestones.map((milestone) => (
                <div
                  key={milestone.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    {milestone.is_reached === 1 ? (
                      <CheckSquare className="h-5 w-5 text-green-600" />
                    ) : (
                      <Target className="h-5 w-5 text-gray-400" />
                    )}
                    <div>
                      <p className={`font-medium ${milestone.is_reached === 1 ? 'text-green-700' : 'text-gray-900'}`}>
                        {milestone.name}
                      </p>
                      {milestone.deadline && (
                        <p className="text-sm text-gray-500">
                          {format(new Date(milestone.deadline), 'MMM d, yyyy')}
                        </p>
                      )}
                    </div>
                  </div>
                  {milestone.is_reached === 1 && (
                    <Badge variant="outline" className="bg-green-50 text-green-700">
                      Reached
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tasks by Stage */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckSquare className="h-5 w-5" />
            Tasks ({tasks.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {tasksLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-20" />
              ))}
            </div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-12">
              <CheckSquare className="h-12 w-12 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No tasks in this project</p>
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(tasksByStage).map(([stage, stageTasks]: [string, any]) => (
                <div key={stage}>
                  <h3 className="font-semibold text-lg text-gray-900 mb-3 flex items-center gap-2">
                    {stage}
                    <Badge variant="secondary">{stageTasks.length}</Badge>
                  </h3>
                  <div className="space-y-2">
                    {stageTasks.map((task: Task) => (
                      <Link key={task.id} href={`/projects/${id}/tasks/${task.id}`}>
                        <div className="p-4 border rounded-lg hover:shadow-md transition-shadow bg-white cursor-pointer">

                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 mb-1">{task.name}</h4>
                            {task.description && (
                              <div
                                className="text-sm text-gray-600 mb-2 line-clamp-2 prose prose-sm max-w-none"
                                dangerouslySetInnerHTML={{ __html: task.description }}
                              />
                            )}
                            <div className="flex flex-wrap gap-2">
                              {task.parent_task_name && (
                                <Badge variant="outline" className="text-xs bg-gray-50">
                                  Subtask of: {task.parent_task_name}
                                </Badge>
                              )}
                              {task.subtask_count > 0 && (
                                <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700">
                                  {task.subtask_count} subtask{task.subtask_count !== 1 ? 's' : ''}
                                </Badge>
                              )}
                              {task.priority > 0 && (
                                <Badge variant="outline" className="text-xs">
                                  Priority {task.priority}
                                </Badge>
                              )}
                              {task.state && (
                                <Badge variant="outline" className="text-xs capitalize">
                                  {task.state.replace(/_/g, ' ')}
                                </Badge>
                              )}
                              {task.progress > 0 && (
                                <Badge variant="outline" className="text-xs">
                                  {task.progress}% complete
                                </Badge>
                              )}
                              {task.date_assign && (
                                <Badge variant="outline" className="text-xs text-gray-600">
                                  Assigned: {format(new Date(task.date_assign), 'MMM d')}
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-4 text-sm flex-shrink-0">
                            {task.date_deadline && (
                              <div className="text-right">
                                <p className="text-xs text-gray-500">Deadline</p>
                                <p className="font-medium">
                                  {format(new Date(task.date_deadline), 'MMM d')}
                                </p>
                              </div>
                            )}
                            {(task.planned_hours || task.effective_hours) && (
                              <div className="text-right">
                                <p className="text-xs text-gray-500">Hours</p>
                                <p className="font-medium">
                                  {task.effective_hours?.toFixed(1) || 0}
                                  {task.planned_hours && ` / ${task.planned_hours.toFixed(1)}`}h
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
