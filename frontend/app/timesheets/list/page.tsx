"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Search, Clock, Calendar } from "lucide-react";
import { format } from "date-fns";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default function TimesheetsListPage() {
  const [search, setSearch] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { data: employees } = useQuery({
    queryKey: ["employees"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/employees?limit=200&active=1`);
      if (!res.ok) throw new Error("Failed to fetch employees");
      return res.json();
    },
  });

  const { data: response, isLoading } = useQuery({
    queryKey: ["timesheets-list", selectedEmployee, startDate, endDate],
    queryFn: async () => {
      const url = new URL(`${API_URL}/api/timesheets`);
      url.searchParams.append("limit", "500");
      if (selectedEmployee !== "all") {
        url.searchParams.append("employee_id", selectedEmployee);
      }
      if (startDate) {
        url.searchParams.append("start_date", startDate);
      }
      if (endDate) {
        url.searchParams.append("end_date", endDate);
      }
      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch timesheets");
      return res.json();
    },
  });

  const timesheets = response?.data || [];

  const filteredTimesheets = timesheets.filter((entry: any) => {
    if (!search) return true;
    return (
      entry.employee_name?.toLowerCase().includes(search.toLowerCase()) ||
      entry.project_name?.toLowerCase().includes(search.toLowerCase()) ||
      entry.name?.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Clock className="w-8 h-8 text-primary" />
          Timesheets - List View
        </h1>
        <p className="text-gray-500 mt-1">Browse timesheet entries</p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search timesheets..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by employee" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Employees</SelectItem>
                {employees?.data?.map((emp: any) => (
                  <SelectItem key={emp.id} value={emp.id.toString()}>
                    {emp.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
              <Input
                type="date"
                placeholder="Start date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
              <Input
                type="date"
                placeholder="End date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(10)].map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTimesheets.map((entry: any) => (
            <Card key={entry.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{entry.employee_name}</h3>
                    <p className="text-sm text-gray-600">{entry.name || "Time entry"}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {entry.project_name && (
                        <Badge variant="secondary">{entry.project_name}</Badge>
                      )}
                      {entry.task_name && (
                        <Badge variant="outline">{entry.task_name}</Badge>
                      )}
                      {entry.partner_name && (
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                          {entry.partner_name}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-6 text-sm">
                    <div className="text-center">
                      <p className="text-gray-500">Date</p>
                      <p className="font-medium">{format(new Date(entry.date), "MMM d, yyyy")}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-500">Hours</p>
                      <p className="text-xl font-bold text-primary">{entry.unit_amount?.toFixed(1)}h</p>
                    </div>
                    {entry.amount != null && entry.amount !== 0 && (
                      <div className="text-center">
                        <p className="text-gray-500">Amount</p>
                        <p className="font-bold text-green-600">${entry.amount.toFixed(2)}</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && filteredTimesheets.length === 0 && (
        <Card className="p-12 text-center">
          <Clock className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500 text-lg">No timesheets found</p>
        </Card>
      )}
    </div>
  );
}
