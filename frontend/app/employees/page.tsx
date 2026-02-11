"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Users } from "lucide-react";
import { ArchivedBadge } from "@/components/ui/archived-badge";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default function EmployeesPage() {
  const [search, setSearch] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [showArchived, setShowArchived] = useState(false);

  const { data: response, isLoading, error } = useQuery({
    queryKey: ["employees", showArchived],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/employees?limit=200&active=${showArchived ? 0 : 1}`);
      if (!res.ok) throw new Error("Failed to fetch employees");
      return res.json();
    },
  });

  const employees = response?.data || [];

  const departments = (employees.length > 0
    ? ["All", ...Array.from(new Set(employees.map((emp: any) => emp.department_name).filter(Boolean)))]
    : ["All"]) as string[];

  const filteredEmployees = employees.filter((employee: any) => {
    const matchesSearch = employee.name.toLowerCase().includes(search.toLowerCase());
    const matchesDepartment =
      selectedDepartment === "all" || selectedDepartment === "All" || employee.department_name === selectedDepartment;
    return matchesSearch && matchesDepartment;
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Users className="w-8 h-8 text-primary" />
          Employee Directory
        </h1>
        <p className="text-gray-500 mt-1">{employees.length} employees</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Search employees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
          <SelectTrigger className="w-full md:w-64">
            <SelectValue placeholder="Filter by department" />
          </SelectTrigger>
          <SelectContent>
            {departments.map((dept) => (
              <SelectItem key={dept} value={dept === "All" ? "all" : dept}>
                {dept}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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

      {/* Error State */}
      {error && (
        <Card className="p-6 text-center">
          <p className="text-red-500">Failed to load employees. Please try again.</p>
        </Card>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center">
                  <Skeleton className="h-20 w-20 rounded-full mb-4" />
                  <Skeleton className="h-5 w-32 mb-2" />
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-4 w-28" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Employees Grid */}
      {!isLoading && !error && (
        <>
          {filteredEmployees.length === 0 ? (
            <Card className="p-12 text-center">
              <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500 text-lg">No employees found</p>
              <p className="text-gray-400 text-sm mt-2">Try adjusting your search or filters</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredEmployees.map((employee: any) => (
                <Link key={employee.id} href={`/employees/${employee.id}`}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full relative">
                    <ArchivedBadge active={employee.active} variant="corner" />
                    <CardContent className="p-6">
                      <div className="flex flex-col items-center text-center">
                        <Avatar className="h-20 w-20 mb-4">
                          <AvatarImage
                            src={employee.avatar_128 ? `${API_URL}/images/${employee.avatar_128}` : undefined}
                            alt={employee.name}
                          />
                          <AvatarFallback className="bg-primary/10 text-primary text-lg">
                            {employee.name.split(" ").map((n: string) => n[0]).join("")}
                          </AvatarFallback>
                        </Avatar>
                        <h3 className="font-semibold text-gray-900 mb-1">{employee.name}</h3>
                        <p className="text-sm text-gray-600 mb-2">{employee.job_title || "Employee"}</p>
                        {employee.department_name && (
                          <Badge variant="secondary" className="text-xs">
                            {employee.department_name}
                          </Badge>
                        )}
                        {employee.work_location && (
                          <p className="text-xs text-gray-500 mt-2">{employee.work_location}</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
