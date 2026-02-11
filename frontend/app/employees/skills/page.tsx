"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Award } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default function SkillsMatrixPage() {
  const { data: matrix, isLoading } = useQuery({
    queryKey: ["skills-matrix"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/employees/meta/skills-matrix`);
      if (!res.ok) throw new Error("Failed to fetch skills matrix");
      return res.json();
    },
  });

  // Group by employee
  const employeeSkills = matrix?.reduce((acc: any, item: any) => {
    if (!acc[item.id]) {
      acc[item.id] = {
        id: item.id,
        name: item.name,
        department: item.department,
        avatar_128: item.avatar_128,
        skills: [],
      };
    }
    acc[item.id].skills.push({
      skill: item.skill,
      skill_type: item.skill_type,
      level_progress: item.level_progress,
    });
    return acc;
  }, {});

  const employees = employeeSkills ? Object.values(employeeSkills) : [];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Award className="w-8 h-8 text-primary" />
          Skills Matrix
        </h1>
        <p className="text-gray-500 mt-1">Employee skills and proficiency levels</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {(employees as any[]).map((employee: any) => (
            <Card key={employee.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <span>{employee.name}</span>
                  {employee.department && (
                    <Badge variant="secondary">{employee.department}</Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {employee.skills.map((skill: any, index: number) => {
                    const color =
                      skill.level_progress >= 80
                        ? "bg-green-100 text-green-800"
                        : skill.level_progress >= 60
                        ? "bg-blue-100 text-blue-800"
                        : skill.level_progress >= 40
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-gray-100 text-gray-800";
                    return (
                      <Badge key={index} className={color} variant="outline">
                        {skill.skill} ({skill.level_progress}%)
                      </Badge>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
