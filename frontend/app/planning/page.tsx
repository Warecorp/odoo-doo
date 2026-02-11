"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar } from "lucide-react";
import { format, startOfMonth, endOfMonth, addMonths, subMonths } from "date-fns";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default function PlanningPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const { data: calendarData, isLoading } = useQuery({
    queryKey: ["planning", "calendar", format(currentMonth, "yyyy-MM")],
    queryFn: async () => {
      const start = format(startOfMonth(currentMonth), "yyyy-MM-dd");
      const end = format(endOfMonth(currentMonth), "yyyy-MM-dd");
      const res = await fetch(`${API_URL}/api/planning/calendar?start_date=${start}&end_date=${end}`);
      if (!res.ok) throw new Error("Failed to fetch planning data");
      return res.json();
    },
  });

  const { data: stats } = useQuery({
    queryKey: ["planning", "stats"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/planning/meta/stats`);
      if (!res.ok) throw new Error("Failed to fetch stats");
      return res.json();
    },
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Calendar className="w-8 h-8 text-primary" />
          Planning
        </h1>
        <p className="text-gray-500 mt-1">Resource scheduling and planning</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Total Slots</p>
            <p className="text-2xl font-bold">{stats?.total_slots?.toLocaleString() || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Assigned Employees</p>
            <p className="text-2xl font-bold">{stats?.unique_employees || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Roles</p>
            <p className="text-2xl font-bold">{stats?.total_roles || 0}</p>
          </CardContent>
        </Card>
      </div>

      {/* Calendar */}
      <Card>
        <CardHeader>
          <CardTitle>Planning Calendar</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-96" />
          ) : (
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              initialDate={format(currentMonth, "yyyy-MM-dd")}
              events={calendarData || []}
              height={600}
              headerToolbar={{
                left: "prev,next today",
                center: "title",
                right: "dayGridMonth,timeGridWeek,timeGridDay",
              }}
              eventDisplay="block"
              eventTimeFormat={{
                hour: '2-digit',
                minute: '2-digit',
                meridiem: false
              }}
              eventContent={renderPlanningEvent}
              datesSet={(dateInfo) => {
                // Update current month when user navigates
                const newMonth = new Date(dateInfo.start);
                setCurrentMonth(newMonth);
              }}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function renderPlanningEvent(eventInfo: any) {
  const { employee_name, role_name } = eventInfo.event.extendedProps;

  return (
    <div className="p-1 text-xs leading-tight">
      {employee_name && (
        <div className="font-semibold truncate">{employee_name}</div>
      )}
      {role_name && (
        <div className="truncate opacity-90">{role_name}</div>
      )}
      {eventInfo.timeText && (
        <div className="text-[10px] opacity-75">{eventInfo.timeText}</div>
      )}
    </div>
  );
}
