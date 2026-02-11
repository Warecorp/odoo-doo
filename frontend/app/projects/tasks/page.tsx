"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, CheckSquare } from "lucide-react";
import { format } from "date-fns";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default function TasksPage() {
  const [search, setSearch] = useState("");
  const [selectedProject, setSelectedProject] = useState("all");

  const { data: projects } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/projects?limit=200&active=1`);
      if (!res.ok) throw new Error("Failed to fetch projects");
      return res.json();
    },
  });

  const { data: tasksResponse, isLoading } = useQuery({
    queryKey: ["tasks", selectedProject, search],
    queryFn: async () => {
      const url = new URL(`${API_URL}/api/projects/tasks`);
      url.searchParams.append("limit", "200");
      if (selectedProject !== "all") {
        // Filter project-specific tasks (would need backend support)
        // For now we'll filter client-side
      }
      if (search) {
        url.searchParams.append("search", search);
      }
      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch tasks");
      return res.json();
    },
  });

  const allTasks = tasksResponse?.data || [];

  const filteredTasks = selectedProject === "all" 
    ? allTasks 
    : allTasks.filter((task: any) => task.project_id === parseInt(selectedProject));

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <CheckSquare className="w-8 h-8 text-primary" />
          Tasks
        </h1>
        <p className="text-gray-500 mt-1">All project tasks</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedProject} onValueChange={setSelectedProject}>
          <SelectTrigger className="w-full md:w-64">
            <SelectValue placeholder="Filter by project" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Projects</SelectItem>
            {projects?.data?.map((proj: any) => (
              <SelectItem key={proj.id} value={proj.id.toString()}>
                {proj.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Tasks List */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task: any) => (
            <Link key={task.id} href={`/projects/${task.project_id}/tasks/${task.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-start gap-3 mb-2">
                      <h3 className="font-semibold text-gray-900">{task.name}</h3>
                      <Badge variant="secondary">{task.stage_name}</Badge>
                    </div>
                    <p className="text-sm text-gray-600">{task.project_name}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {task.priority > 0 && (
                        <Badge variant="outline" className="text-xs">
                          Priority {task.priority}
                        </Badge>
                      )}
                      {task.state && (
                        <Badge variant="outline" className="text-xs">
                          {task.state}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-6 text-sm">
                    {task.date_deadline && (
                      <div className="text-center">
                        <p className="text-gray-500">Deadline</p>
                        <p className="font-medium">{format(new Date(task.date_deadline), "MMM d")}</p>
                      </div>
                    )}
                    {task.planned_hours > 0 && (
                      <div className="text-center">
                        <p className="text-gray-500">Hours</p>
                        <p className="font-medium">{task.planned_hours}h</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {!isLoading && filteredTasks.length === 0 && (
        <Card className="p-12 text-center">
          <CheckSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500 text-lg">No tasks found</p>
        </Card>
      )}
    </div>
  );
}
