"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Mail, MapPin, Users, Briefcase, Award, Phone, Clock, Home, AlertCircle, Calendar, FileText, DollarSign, CalendarDays } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export default function EmployeeDetailPage() {
  const params = useParams();
  const id = params?.id;

  const { data: employee, isLoading } = useQuery({
    queryKey: ["employee", id],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/employees/${id}`);
      if (!res.ok) throw new Error("Failed to fetch employee");
      return res.json();
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto">
        <Skeleton className="h-64 w-full mb-6" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Employee not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header Card */}
      <Card className="mb-6">
        <CardContent className="p-8">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <Avatar className="h-32 w-32">
              <AvatarImage
                src={employee.avatar_1920 ? `${API_URL}/images/${employee.avatar_1920}` :
                     employee.avatar_512 ? `${API_URL}/images/${employee.avatar_512}` :
                     employee.avatar_128 ? `${API_URL}/images/${employee.avatar_128}` : undefined}
                alt={employee.name}
              />
              <AvatarFallback className="bg-primary/10 text-primary text-3xl">
                {employee.name.split(" ").map((n: string) => n[0]).join("")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{employee.name}</h1>
              <p className="text-xl text-gray-600 mb-4">{employee.job_title || "Employee"}</p>
              <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                {employee.work_email && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail className="w-4 h-4" />
                    <a href={`mailto:${employee.work_email}`} className="hover:text-primary">
                      {employee.work_email}
                    </a>
                  </div>
                )}
                {employee.work_location && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPin className="w-4 h-4" />
                    {employee.work_location}
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Work Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5" />
              Work Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {employee.company_name && (
              <div>
                <p className="text-sm text-gray-500">Company</p>
                <p className="font-medium">{employee.company_name}</p>
              </div>
            )}
            {employee.department_full_name && (
              <div>
                <p className="text-sm text-gray-500">Department</p>
                <p className="font-medium">{employee.department_full_name}</p>
              </div>
            )}
            {employee.job_title && (
              <div>
                <p className="text-sm text-gray-500">Job Title</p>
                <p className="font-medium">{employee.job_title}</p>
              </div>
            )}
            {employee.manager_name && (
              <div>
                <p className="text-sm text-gray-500">Manager</p>
                <p className="font-medium">{employee.manager_name}</p>
              </div>
            )}
            {employee.coach_name && (
              <div>
                <p className="text-sm text-gray-500">Coach</p>
                <p className="font-medium">{employee.coach_name}</p>
              </div>
            )}
            {employee.work_location && (
              <div>
                <p className="text-sm text-gray-500">Work Location</p>
                <p className="font-medium">{employee.work_location}</p>
              </div>
            )}
            {employee.work_location_type && (
              <div>
                <p className="text-sm text-gray-500">Location Type</p>
                <p className="font-medium capitalize">{employee.work_location_type}</p>
              </div>
            )}
            {employee.create_date && (
              <div>
                <p className="text-sm text-gray-500">Created</p>
                <p className="font-medium">{new Date(employee.create_date).toLocaleDateString()}</p>
              </div>
            )}
            {employee.write_date && (
              <div>
                <p className="text-sm text-gray-500">Last Updated</p>
                <p className="font-medium">{new Date(employee.write_date).toLocaleDateString()}</p>
              </div>
            )}
            {employee.is_flexible === 1 && (
              <div>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  Flexible Schedule
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="w-5 h-5" />
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {employee.work_email && (
              <div>
                <p className="text-sm text-gray-500">Work Email</p>
                <a href={`mailto:${employee.work_email}`} className="font-medium text-primary hover:underline">
                  {employee.work_email}
                </a>
              </div>
            )}
            {employee.work_phone && (
              <div>
                <p className="text-sm text-gray-500">Work Phone</p>
                <a href={`tel:${employee.work_phone}`} className="font-medium text-primary hover:underline">
                  {employee.work_phone}
                </a>
              </div>
            )}
            {employee.tz && (
              <div>
                <p className="text-sm text-gray-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Timezone
                </p>
                <p className="font-medium">{employee.tz}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Personal Information */}
        {(employee.private_street || employee.private_city || employee.emergency_contact || employee.emergency_phone || employee.km_home_work) && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Home className="w-5 h-5" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {(employee.private_street || employee.private_city) && (
                <div>
                  <p className="text-sm text-gray-500">Home Address</p>
                  <p className="font-medium">
                    {[employee.private_street, employee.private_city].filter(Boolean).join(', ')}
                  </p>
                </div>
              )}
              {employee.km_home_work && (
                <div>
                  <p className="text-sm text-gray-500">Distance to Work</p>
                  <p className="font-medium">{employee.km_home_work} km</p>
                </div>
              )}
              {employee.emergency_contact && (
                <div>
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    Emergency Contact
                  </p>
                  <p className="font-medium">{employee.emergency_contact}</p>
                </div>
              )}
              {employee.emergency_phone && (
                <div>
                  <p className="text-sm text-gray-500">Emergency Phone</p>
                  <a href={`tel:${employee.emergency_phone}`} className="font-medium text-primary hover:underline">
                    {employee.emergency_phone}
                  </a>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Timesheet Summary */}
        {employee.timesheet_summary && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Last 30 Days
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-gray-500">Total Hours</p>
                <p className="text-2xl font-bold text-primary">
                  {employee.timesheet_summary.total_hours?.toFixed(1) || 0}h
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Days Logged</p>
                <p className="font-medium">{employee.timesheet_summary.days_logged || 0} days</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Entries</p>
                <p className="font-medium">{employee.timesheet_summary.entry_count || 0}</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Skills */}
      {employee.skills && employee.skills.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5" />
              Skills ({employee.skills.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {employee.skills.map((skill: any, index: number) => (
                <Badge key={index} variant="secondary">
                  {skill.name} {skill.level_progress && `(${skill.level_progress}%)`}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Direct Reports */}
      {employee.direct_reports && employee.direct_reports.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Direct Reports ({employee.direct_reports.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {employee.direct_reports.map((report: any) => (
                <div key={report.id} className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage
                      src={report.avatar_128 ? `${API_URL}/images/${report.avatar_128}` : undefined}
                      alt={report.name}
                    />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {report.name.split(" ").map((n: string) => n[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{report.name}</p>
                    <p className="text-sm text-gray-500">{report.work_email}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Contracts */}
      {employee.contracts && employee.contracts.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Contracts ({employee.contracts.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {employee.contracts.map((contract: any) => (
                <div key={contract.id} className="p-3 border rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium">{contract.name || 'Contract'}</p>
                      <p className="text-sm text-gray-500">
                        {contract.date_start && new Date(contract.date_start).toLocaleDateString()} -
                        {contract.date_end ? new Date(contract.date_end).toLocaleDateString() : 'Ongoing'}
                      </p>
                    </div>
                    <Badge variant={contract.state === 'open' ? 'default' : 'secondary'}>
                      {contract.state}
                    </Badge>
                  </div>
                  {(contract.wage || contract.final_yearly_costs) && (
                    <div className="flex gap-4 text-sm mt-2 pt-2 border-t">
                      {contract.wage && (
                        <div>
                          <span className="text-gray-500">Wage: </span>
                          <span className="font-medium">${contract.wage.toLocaleString()}</span>
                        </div>
                      )}
                      {contract.final_yearly_costs && (
                        <div>
                          <span className="text-gray-500">Yearly Cost: </span>
                          <span className="font-medium">${contract.final_yearly_costs.toLocaleString()}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Expense Sheets */}
      {employee.expense_sheets && employee.expense_sheets.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Recent Expenses ({employee.expense_sheets.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {employee.expense_sheets.slice(0, 5).map((sheet: any) => (
                <div key={sheet.id} className="p-3 border rounded-lg flex justify-between items-center">
                  <div>
                    <p className="font-medium">{sheet.name}</p>
                    <p className="text-xs text-gray-500">
                      {sheet.create_date && new Date(sheet.create_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">${sheet.total_amount?.toFixed(2) || '0.00'}</p>
                    <Badge variant="outline" className="text-xs">{sheet.state}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Planning Slots */}
      {employee.planning_slots && employee.planning_slots.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="w-5 h-5" />
              Planning Schedule ({employee.planning_slots.length} slots)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {employee.planning_slots.map((slot: any) => (
                <div key={slot.id} className="p-3 border rounded">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-medium text-sm">{slot.name || 'Shift'}</p>
                    {slot.role_name && (
                      <Badge variant="outline" className="text-xs">{slot.role_name}</Badge>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 space-y-0.5">
                    {slot.start_datetime && (
                      <div>
                        Start: {new Date(slot.start_datetime).toLocaleString()}
                      </div>
                    )}
                    {slot.end_datetime && (
                      <div>
                        End: {new Date(slot.end_datetime).toLocaleString()}
                      </div>
                    )}
                    {slot.allocated_hours && (
                      <div className="font-medium text-primary">
                        {slot.allocated_hours}h allocated
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
