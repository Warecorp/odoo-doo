"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { DollarSign, Target, User } from "lucide-react";
import { ArchivedBadge } from "@/components/ui/archived-badge";
import { cn } from "@/lib/utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

const PRIORITY_COLORS: Record<number, string> = {
  0: "bg-gray-100 text-gray-700",
  1: "bg-blue-100 text-blue-700",
  2: "bg-yellow-100 text-yellow-700",
  3: "bg-red-100 text-red-700",
};

export default function CRMPage() {
  const [showArchived, setShowArchived] = useState(false);

  const { data: pipeline, isLoading } = useQuery({
    queryKey: ["crm", "pipeline", showArchived],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/crm/pipeline?active=${showArchived ? 0 : 1}`);
      if (!res.ok) throw new Error("Failed to fetch pipeline");
      return res.json();
    },
  });

  const { data: stats } = useQuery({
    queryKey: ["crm", "stats"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/crm/meta/stats`);
      if (!res.ok) throw new Error("Failed to fetch stats");
      return res.json();
    },
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">CRM Pipeline</h1>
          <p className="text-gray-500 mt-1">Manage opportunities and leads</p>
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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Link href="/crm/opportunities">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Pipeline</p>
                <p className="text-2xl font-bold">
                  ${(stats?.total_pipeline / 1000)?.toFixed(1)}k
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-primary/20" />
            </div>
          </CardContent>
          </Card>
        </Link>
        <Link href="/crm/opportunities">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Weighted Revenue</p>
                <p className="text-2xl font-bold">
                  ${(stats?.weighted_revenue / 1000)?.toFixed(1)}k
                </p>
              </div>
              <Target className="w-8 h-8 text-primary/20" />
            </div>
          </CardContent>
          </Card>
        </Link>
        <Link href="/crm/opportunities?type=opportunity">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Opportunities</p>
                  <p className="text-2xl font-bold">{stats?.total_opportunities}</p>
                </div>
                <Target className="w-8 h-8 text-primary/20" />
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/crm/opportunities?type=lead">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Leads</p>
                  <p className="text-2xl font-bold">{stats?.total_leads}</p>
                </div>
                <User className="w-8 h-8 text-primary/20" />
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Kanban Board */}
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex gap-4 min-w-max">
          {isLoading ? (
            [...Array(6)].map((_, i) => (
              <div key={i} className="w-80">
                <Skeleton className="h-8 w-full mb-4" />
                <div className="space-y-3">
                  {[...Array(3)].map((_, j) => (
                    <Skeleton key={j} className="h-32" />
                  ))}
                </div>
              </div>
            ))
          ) : (
            pipeline?.stages?.map((stage: any) => (
              <KanbanColumn
                key={stage.id}
                stage={stage}
                leads={pipeline?.leads?.[stage.name] || []}
              />
            ))
          )}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}

function KanbanColumn({ stage, leads }: { stage: any; leads: any[] }) {
  const totalValue = leads.reduce((sum, lead) => sum + (lead.expected_revenue || 0), 0);

  return (
    <div className="w-80 flex-shrink-0">
      <div className="bg-gray-100 rounded-lg p-3">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900">{stage.name}</h3>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>{leads.length}</span>
            <span>•</span>
            <span>${(totalValue / 1000).toFixed(0)}k</span>
          </div>
        </div>

        <div className="space-y-3">
          {leads.map((lead: any) => (
            <KanbanCard key={lead.id} lead={lead} />
          ))}
        </div>
      </div>
    </div>
  );
}

function KanbanCard({ lead }: { lead: any }) {
  return (
    <Link href={`/crm/${lead.id}`}>
      <div className="bg-white rounded-md shadow-sm border border-gray-200 p-4 cursor-pointer hover:shadow-md transition-shadow relative">
        <ArchivedBadge active={lead.active} variant="corner" />
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-medium text-sm text-gray-900 line-clamp-2">{lead.name}</h4>
        <Badge variant="outline" className={cn("text-xs", PRIORITY_COLORS[lead.priority || 0])}>
          P{lead.priority || 0}
        </Badge>
      </div>

      {lead.partner_name && (
        <p className="text-xs text-gray-500 mb-2">{lead.partner_name}</p>
      )}

      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-2">
          <Avatar className="w-6 h-6">
            <AvatarFallback className="text-xs bg-primary/10 text-primary">
              {lead.user_name?.charAt(0) || "?"}
            </AvatarFallback>
          </Avatar>
          <span className="text-xs text-gray-500">{lead.user_name}</span>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold">${(lead.expected_revenue || 0).toLocaleString()}</p>
          <p className="text-xs text-gray-500">{lead.probability}%</p>
        </div>
      </div>
      </div>
    </Link>
  );
}
