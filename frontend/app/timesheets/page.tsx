"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Clock, User, Briefcase, CheckSquare, DollarSign, Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default function TimesheetsPage() {
  const [selectedEmployee, setSelectedEmployee] = useState<string>("all");
  const [view, setView] = useState<"dayGridMonth" | "timeGridWeek">("dayGridMonth");
  const [selectedEvent, setSelectedEvent] = useState<any>(null);

  const { data: employees, isLoading: employeesLoading } = useQuery({
    queryKey: ["employees"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/employees?limit=200`);
      if (!res.ok) throw new Error("Failed to fetch employees");
      return res.json();
    },
  });

  const { data: calendarData, isLoading: calendarLoading, error: calendarError } = useQuery({
    queryKey: ["timesheets", "calendar", selectedEmployee],
    queryFn: async () => {
      // Show data from 2021 to 2026 to include all historical timesheets
      const start = "2021-01-01";
      const end = "2026-12-31";
      const url = new URL(`${API_URL}/api/timesheets/calendar`);
      url.searchParams.append("start_date", start);
      url.searchParams.append("end_date", end);
      if (selectedEmployee !== "all") {
        url.searchParams.append("employee_id", selectedEmployee);
      }
      console.log("Fetching calendar data:", url.toString());
      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch calendar data");
      const data = await res.json();
      console.log("Calendar data received:", data?.length || 0, "entries");
      return data;
    },
  });

  const calendarEvents = (calendarData || [])
    .filter((entry: any) => entry.unit_amount > 0) // Filter out zero-hour entries
    .map((entry: any) => {
      const hours = entry.unit_amount;
      return {
        id: entry.id,
        title: `${entry.employee_name}: ${hours.toFixed(1)}h`,
        date: entry.date,
        extendedProps: {
          rawData: entry, // Store full entry data
          employee: entry.employee_name,
          hours: hours,
          project: entry.project_name,
          task: entry.task_name,
          avatar: entry.employee_avatar,
          partner: entry.partner_name,
          amount: entry.amount,
          description: entry.title,
        },
        backgroundColor: hours > 8 ? "#E74C3C" : hours < 4 ? "#F9D71C" : "#714B67",
      };
    });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Timesheets</h1>
        <p className="text-gray-500 mt-1">View hours logged by employees</p>
      </div>

      <Card className="mb-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Calendar View</CardTitle>
          <div className="flex gap-4">
            <Select value={view} onValueChange={(v) => setView(v as any)}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="View" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dayGridMonth">Month</SelectItem>
                <SelectItem value="timeGridWeek">Week</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
              <SelectTrigger className="w-48">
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
          </div>
        </CardHeader>
        <CardContent>
          {calendarLoading ? (
            <Skeleton className="h-96" />
          ) : (
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView={view}
              events={calendarEvents}
              headerToolbar={{
                left: "prev,next today",
                center: "title",
                right: "dayGridMonth,timeGridWeek",
              }}
              height={600}
              eventContent={renderEventContent}
              eventClick={(info) => {
                setSelectedEvent(info.event);
              }}
              eventClassNames="cursor-pointer hover:opacity-80"
            />
          )}
        </CardContent>
      </Card>

      {/* Timesheet Detail Dialog */}
      <Dialog open={!!selectedEvent} onOpenChange={(open) => !open && setSelectedEvent(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Timesheet Entry Details</DialogTitle>
          </DialogHeader>
          {selectedEvent && (
            <div className="space-y-6">
              {/* Header with employee and hours */}
              <div className="flex items-center justify-between pb-4 border-b">
                <div className="flex items-center gap-3">
                  {selectedEvent.extendedProps.avatar && (
                    <Avatar>
                      <AvatarImage
                        src={`${API_URL}/images/${selectedEvent.extendedProps.avatar}`}
                        alt={selectedEvent.extendedProps.employee}
                      />
                      <AvatarFallback>
                        {selectedEvent.extendedProps.employee?.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div>
                    <h3 className="font-semibold text-lg">{selectedEvent.extendedProps.employee}</h3>
                    <p className="text-sm text-gray-500">
                      {format(new Date(selectedEvent.start), "MMMM d, yyyy")}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-[#714B67]">
                    {selectedEvent.extendedProps.hours.toFixed(1)}h
                  </div>
                  <p className="text-sm text-gray-500">Hours Logged</p>
                </div>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-4">
                {selectedEvent.extendedProps.description && (
                  <div className="col-span-2 flex items-start gap-3">
                    <CheckSquare className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-500">Description</p>
                      <p className="text-base mt-1">{selectedEvent.extendedProps.description}</p>
                    </div>
                  </div>
                )}

                {selectedEvent.extendedProps.project && (
                  <div className="flex items-start gap-3">
                    <Briefcase className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-500">Project</p>
                      <p className="text-base mt-1">{selectedEvent.extendedProps.project}</p>
                    </div>
                  </div>
                )}

                {selectedEvent.extendedProps.task && (
                  <div className="flex items-start gap-3">
                    <CheckSquare className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-500">Task</p>
                      <p className="text-base mt-1">{selectedEvent.extendedProps.task}</p>
                    </div>
                  </div>
                )}

                {selectedEvent.extendedProps.partner && (
                  <div className="flex items-start gap-3">
                    <User className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-500">Customer</p>
                      <p className="text-base mt-1">{selectedEvent.extendedProps.partner}</p>
                    </div>
                  </div>
                )}

                {selectedEvent.extendedProps.amount !== null && selectedEvent.extendedProps.amount !== undefined && (
                  <div className="flex items-start gap-3">
                    <DollarSign className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-500">Amount</p>
                      <p className="text-base mt-1">
                        ${Math.abs(selectedEvent.extendedProps.amount).toFixed(2)}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="pt-4 border-t flex items-center justify-between text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="h-4 w-4" />
                  <span>Entry ID: {selectedEvent.id}</span>
                </div>
                <Badge
                  variant={selectedEvent.extendedProps.hours > 8 ? "destructive" : "secondary"}
                >
                  {selectedEvent.extendedProps.hours > 8 ? "Overtime" : "Regular"}
                </Badge>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Total Entries</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{calendarEvents.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Total Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {calendarEvents.reduce((sum: number, e: any) => sum + (e.extendedProps.hours || 0), 0).toFixed(1)}h
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Average per Day</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {(calendarEvents.reduce((sum: number, e: any) => sum + (e.extendedProps.hours || 0), 0) /
                (calendarEvents.length || 1)).toFixed(1)}h
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function renderEventContent(eventInfo: any) {
  return (
    <div className="p-1 text-xs">
      <div className="font-semibold truncate">{eventInfo.event.extendedProps.employee}</div>
      <div>{eventInfo.event.extendedProps.hours}h</div>
    </div>
  );
}
