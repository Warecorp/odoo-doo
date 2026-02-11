'use client'

import { useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import {
  ArrowLeft, CheckSquare, Calendar, Clock, User, Flag,
  TrendingUp, FileText, Users
} from 'lucide-react'
import { format } from 'date-fns'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function TaskDetailPage() {
  const params = useParams()
  const projectId = params?.id
  const taskId = params?.taskId

  const { data: task, isLoading } = useQuery({
    queryKey: ['task', taskId],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/projects/${projectId}/tasks/${taskId}`)
      if (!res.ok) throw new Error('Failed to fetch task')
      return res.json()
    },
    enabled: !!(projectId && taskId)
  })

  if (isLoading) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <Skeleton className="h-48 w-full mb-6" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (!task) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Task not found</p>
        <Link href={`/projects/${projectId}`}>
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Project
          </Button>
        </Link>
      </div>
    )
  }

  const getPriorityColor = (priority: number) => {
    if (priority === 0) return 'bg-gray-100 text-gray-700'
    if (priority === 1) return 'bg-yellow-100 text-yellow-700'
    if (priority === 2) return 'bg-orange-100 text-orange-700'
    return 'bg-red-100 text-red-700'
  }

  const getStateColor = (state: string) => {
    switch (state) {
      case 'done': return 'bg-green-100 text-green-800'
      case 'in_progress': return 'bg-blue-100 text-blue-800'
      case 'waiting': return 'bg-yellow-100 text-yellow-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Back Button */}
      <Link href={`/projects/${projectId}`}>
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Project
        </Button>
      </Link>

      {/* Task Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <CheckSquare className="h-8 w-8 text-[#714B67]" />
                <h1 className="text-3xl font-bold text-gray-900">{task.name}</h1>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                {task.stage_name && (
                  <Badge variant="secondary">{task.stage_name}</Badge>
                )}
                {task.state && (
                  <Badge className={getStateColor(task.state)}>
                    {task.state.replace(/_/g, ' ')}
                  </Badge>
                )}
                {task.priority !== undefined && task.priority > 0 && (
                  <Badge className={getPriorityColor(task.priority)}>
                    <Flag className="h-3 w-3 mr-1" />
                    Priority {task.priority}
                  </Badge>
                )}
                {task.progress > 0 && (
                  <Badge variant="outline" className="bg-green-50 text-green-700">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    {task.progress}% Complete
                  </Badge>
                )}
              </div>
              {task.description && (
                <div
                  className="text-gray-600 prose prose-sm max-w-none mb-4"
                  dangerouslySetInnerHTML={{ __html: task.description }}
                />
              )}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                {task.project_name && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <FileText className="h-4 w-4 text-[#714B67]" />
                    <span className="font-medium">Project:</span>
                    <Link href={`/projects/${task.project_id}`} className="text-[#714B67] hover:underline">
                      {task.project_name}
                    </Link>
                  </div>
                )}
                {task.parent_task_name && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <CheckSquare className="h-4 w-4 text-[#714B67]" />
                    <span className="font-medium">Parent:</span>
                    <span>{task.parent_task_name}</span>
                  </div>
                )}
                {task.date_deadline && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <Calendar className="h-4 w-4 text-[#714B67]" />
                    <span className="font-medium">Deadline:</span>
                    <span>{format(new Date(task.date_deadline), 'MMM d, yyyy')}</span>
                  </div>
                )}
                {task.planned_hours > 0 && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <Clock className="h-4 w-4 text-[#714B67]" />
                    <span className="font-medium">Planned:</span>
                    <span>{task.planned_hours.toFixed(1)}h</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Time Summary */}
      {task.timesheet_summary && task.timesheet_summary.total_hours > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Hours</p>
                  <p className="text-2xl font-bold text-[#714B67]">
                    {task.timesheet_summary.total_hours.toFixed(1)}h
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
                  <p className="text-sm text-gray-500">Team Members</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {task.timesheet_summary.unique_employees}
                  </p>
                </div>
                <Users className="h-8 w-8 text-gray-300" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Time Entries</p>
                  <p className="text-2xl font-bold text-green-600">
                    {task.timesheet_summary.entry_count}
                  </p>
                </div>
                <FileText className="h-8 w-8 text-gray-300" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Subtasks */}
      {task.subtasks && task.subtasks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5" />
              Subtasks ({task.subtasks.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {task.subtasks.map((subtask: any) => (
                <div
                  key={subtask.id}
                  className="p-3 border rounded-lg hover:bg-gray-50 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <CheckSquare className={`h-5 w-5 ${subtask.state === 'done' ? 'text-green-600' : 'text-gray-400'}`} />
                    <span className="font-medium">{subtask.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {subtask.progress > 0 && (
                      <Badge variant="outline" className="text-xs">
                        {subtask.progress}%
                      </Badge>
                    )}
                    <Badge className={getStateColor(subtask.state)}>
                      {subtask.state.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Timesheets */}
      {task.timesheets && task.timesheets.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Time Logged ({task.timesheets.length} entries)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b">
                  <tr className="text-left text-sm text-gray-500">
                    <th className="pb-3 font-medium">Date</th>
                    <th className="pb-3 font-medium">Employee</th>
                    <th className="pb-3 font-medium">Description</th>
                    <th className="pb-3 font-medium text-right">Hours</th>
                  </tr>
                </thead>
                <tbody>
                  {task.timesheets.map((entry: any) => (
                    <tr key={entry.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 text-sm text-gray-600">
                        {entry.date ? format(new Date(entry.date), 'MMM d, yyyy') : '-'}
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-[#714B67]" />
                          <span className="font-medium">{entry.employee_name || entry.user_name || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="py-3 text-sm text-gray-700">
                        {entry.description || '-'}
                      </td>
                      <td className="py-3 text-right font-medium text-[#714B67]">
                        {entry.hours.toFixed(2)}h
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t bg-gray-50">
                  <tr>
                    <td colSpan={3} className="py-3 text-right font-semibold text-gray-700">
                      Total:
                    </td>
                    <td className="py-3 text-right font-bold text-[#714B67]">
                      {task.timesheets.reduce((sum: number, e: any) => sum + e.hours, 0).toFixed(2)}h
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {(!task.timesheets || task.timesheets.length === 0) && (
        <Card>
          <CardContent className="py-12 text-center">
            <Clock className="h-12 w-12 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">No time entries logged for this task</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
