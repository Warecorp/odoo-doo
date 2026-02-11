"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Network } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default function OrgChartPage() {
  const { data: orgChart, isLoading } = useQuery({
    queryKey: ["org-chart"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/employees/meta/org-chart`);
      if (!res.ok) throw new Error("Failed to fetch org chart");
      return res.json();
    },
  });

  const renderEmployee = (employee: any, level: number = 0) => {
    return (
      <div key={employee.id} className="mb-4">
        <Link href={`/employees/${employee.id}`}>
          <Card
            className="hover:shadow-lg transition-shadow cursor-pointer"
            style={{ marginLeft: `${level * 2}rem` }}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarImage
                    src={employee.avatar_128 ? `${API_URL}/images/${employee.avatar_128}` : undefined}
                    alt={employee.name}
                  />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {employee.name.split(" ").map((n: string) => n[0]).join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="font-semibold">{employee.name}</h3>
                  <p className="text-sm text-gray-500">{employee.job_title}</p>
                </div>
                {employee.department_name && (
                  <Badge variant="secondary">{employee.department_name}</Badge>
                )}
              </div>
            </CardContent>
          </Card>
        </Link>
        {employee.children &&
          employee.children.length > 0 &&
          employee.children.map((child: any) => renderEmployee(child, level + 1))}
      </div>
    );
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Network className="w-8 h-8 text-primary" />
          Organization Chart
        </h1>
        <p className="text-gray-500 mt-1">Company hierarchy and reporting structure</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-24" style={{ marginLeft: `${(i % 3) * 2}rem` }} />
          ))}
        </div>
      ) : (
        <div>
          {orgChart?.map((employee: any) => renderEmployee(employee))}
        </div>
      )}
    </div>
  );
}
