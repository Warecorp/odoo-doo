"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Briefcase, CheckCircle2, Circle } from "lucide-react";
import { ArchivedBadge } from "@/components/ui/archived-badge";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default function ProjectsPage() {
  const [showArchived, setShowArchived] = useState(false);

  const { data: response, isLoading } = useQuery({
    queryKey: ["projects", showArchived],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/projects?active=${showArchived ? 0 : 1}`);
      if (!res.ok) throw new Error("Failed to fetch projects");
      return res.json();
    },
  });

  const projects = response?.data || [];

  const { data: stats } = useQuery({
    queryKey: ["projects", "stats"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/projects/meta/stats`);
      if (!res.ok) throw new Error("Failed to fetch stats");
      return res.json();
    },
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Briefcase className="w-8 h-8 text-primary" />
            Projects
          </h1>
          <p className="text-gray-500 mt-1">Manage your projects and tasks</p>
        </div>
        <button
          onClick={() => setShowArchived(!showArchived)}
          className={`px-4 py-2 rounded-md border transition-colors ${
            showArchived
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-white border-gray-300 hover:bg-gray-50"
          }`}
        >
          {showArchived ? "Show Active" : "Show Archived"}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Active Projects</p>
                <p className="text-2xl font-bold">{stats?.total_projects || 0}</p>
              </div>
              <Briefcase className="w-8 h-8 text-primary/20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Open Tasks</p>
                <p className="text-2xl font-bold">{stats?.open_tasks || 0}</p>
              </div>
              <Circle className="w-8 h-8 text-primary/20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Overdue Tasks</p>
                <p className="text-2xl font-bold text-red-500">{stats?.overdue_tasks || 0}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-red-500/20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Projects List */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project: any) => (
            <Link key={project.id} href={`/projects/${project.id}`}>
              <Card className="hover:shadow-lg transition-shadow h-full relative">
                <ArchivedBadge active={project.active} variant="corner" />
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="truncate">{project.name}</span>
                    {project.stage_name && (
                      <Badge variant="secondary" className="ml-2 shrink-0">
                        {project.stage_name}
                      </Badge>
                    )}
                  </CardTitle>
                  {project.partner_name && (
                    <p className="text-sm text-gray-500">{project.partner_name}</p>
                  )}
                </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Total Tasks</span>
                    <span className="font-medium">{project.task_count || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Open Tasks</span>
                    <span className="font-medium">{project.open_task_count || 0}</span>
                  </div>
                  {project.manager_name && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Manager</span>
                      <span className="font-medium truncate ml-2">{project.manager_name}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            </Link>
          ))}
        </div>
      )}

      {!isLoading && projects.length === 0 && (
        <Card className="p-12 text-center">
          <Briefcase className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500 text-lg">No projects found</p>
        </Card>
      )}
    </div>
  );
}
