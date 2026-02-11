"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  Users,
  Clock,
  Target,
  Briefcase,
  TrendingUp,
  TrendingDown,
  Calendar
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell 
} from "recharts";
import { cn } from "@/lib/utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

const COLORS = ["#714B67", "#00A09D", "#F9D71C", "#E74C3C", "#3498DB"];

export default function DashboardPage() {
  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ["dashboard", "overview"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/dashboard/overview`);
      if (!res.ok) throw new Error("Failed to fetch overview");
      return res.json();
    },
  });

  const { data: topEmployees, isLoading: employeesLoading } = useQuery({
    queryKey: ["dashboard", "top-employees"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/dashboard/top-employees`);
      if (!res.ok) throw new Error("Failed to fetch top employees");
      return res.json();
    },
  });

  const { data: topProjects, isLoading: projectsLoading } = useQuery({
    queryKey: ["dashboard", "top-projects"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/dashboard/top-projects`);
      if (!res.ok) throw new Error("Failed to fetch top projects");
      return res.json();
    },
  });

  const { data: pipeline, isLoading: pipelineLoading } = useQuery({
    queryKey: ["dashboard", "pipeline"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/dashboard/pipeline`);
      if (!res.ok) throw new Error("Failed to fetch pipeline");
      return res.json();
    },
  });

  const { data: departments, isLoading: deptLoading } = useQuery({
    queryKey: ["dashboard", "departments"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/dashboard/departments`);
      if (!res.ok) throw new Error("Failed to fetch departments");
      return res.json();
    },
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your Odoo data</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Employees"
          value={overview?.total_employees}
          icon={<Users className="w-5 h-5" />}
          loading={overviewLoading}
          href="/employees"
        />
        <StatCard
          title="Active Projects"
          value={overview?.active_projects}
          icon={<Briefcase className="w-5 h-5" />}
          loading={overviewLoading}
          href="/projects"
        />
        <StatCard
          title="Hours This Month"
          value={overview?.hours_this_month?.toFixed(0)}
          icon={<Clock className="w-5 h-5" />}
          loading={overviewLoading}
          href="/timesheets"
        />
        <StatCard
          title="Pipeline Value"
          value={`$${(overview?.total_pipeline / 1000)?.toFixed(1)}k`}
          icon={<Target className="w-5 h-5" />}
          loading={overviewLoading}
          href="/crm/opportunities"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Pipeline Chart */}
        <Link href="/crm/opportunities">
          <Card className="cursor-pointer transition-shadow hover:shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Sales Pipeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              {pipelineLoading ? (
                <Skeleton className="h-64" />
              ) : (
                <ResponsiveContainer width="100%" height={256}>
                  <BarChart data={pipeline || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="stage" tick={{ fontSize: 12 }} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#714B67" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Link>

        {/* Department Distribution */}
        <Link href="/employees">
          <Card className="cursor-pointer transition-shadow hover:shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                Department Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              {deptLoading ? (
                <Skeleton className="h-64" />
              ) : (
                <ResponsiveContainer width="100%" height={256}>
                  <PieChart>
                    <Pie
                      data={departments || []}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="count"
                      nameKey="name"
                    >
                      {(departments || []).map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Employees */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Top Employees (Last 30 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {employeesLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {(topEmployees || []).map((employee: any) => (
                  <Link key={employee.id} href={`/employees/${employee.id}`}>
                    <div className="flex items-center gap-4 p-2 -mx-2 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                      <Avatar className="h-10 w-10">
                        <AvatarImage
                          src={employee.avatar_128 ? `${API_URL}/images/${employee.avatar_128}` : undefined}
                          alt={employee.name}
                        />
                        <AvatarFallback>{employee.name.split(' ').map((n: string) => n[0]).join('')}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{employee.name}</p>
                        <p className="text-xs text-gray-500">{employee.department}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold">{employee.hours?.toFixed(1)}h</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Projects */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-primary" />
              Top Projects (Last 30 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {projectsLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {(topProjects || []).map((project: any) => (
                  <Link key={project.id} href={`/projects/${project.id}`}>
                    <div className="flex items-center gap-4 p-2 -mx-2 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Briefcase className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{project.name}</p>
                        <p className="text-xs text-gray-500">{project.partner || "Internal"}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold">{project.hours?.toFixed(1)}h</p>
                        <p className="text-xs text-gray-500">{project.open_task_count} tasks</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  loading,
  href
}: {
  title: string;
  value: string | number | undefined;
  icon: React.ReactNode;
  loading: boolean;
  href?: string;
}) {
  const content = (
    <CardContent className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          {loading ? (
            <Skeleton className="h-8 w-20 mt-1" />
          ) : (
            <p className="text-2xl font-bold mt-1">{value ?? "-"}</p>
          )}
        </div>
        <div className="p-3 bg-primary/10 rounded-lg text-primary">
          {icon}
        </div>
      </div>
    </CardContent>
  );

  if (href) {
    return (
      <Link href={href}>
        <Card className="cursor-pointer transition-shadow hover:shadow-md">
          {content}
        </Card>
      </Link>
    );
  }

  return <Card>{content}</Card>;
}
