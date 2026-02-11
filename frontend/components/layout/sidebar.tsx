"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Calendar,
  Briefcase,
  Target,
  Clock,
  Brain,
  Settings,
  ChevronDown,
  Menu,
  X,
  Contact,
  ShoppingCart,
  BookOpen,
  Receipt,
  Mail,
  FileText,
  CreditCard,
  CalendarDays,
  UserCheck,
  ShoppingBag
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  children?: { label: string; href: string }[];
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/", icon: <LayoutDashboard className="w-5 h-5" /> },
  { 
    label: "Employees", 
    href: "/employees", 
    icon: <Users className="w-5 h-5" />,
    children: [
      { label: "Directory", href: "/employees" },
      { label: "Skills Matrix", href: "/employees/skills" },
      { label: "Org Chart", href: "/employees/org-chart" },
    ]
  },
  { 
    label: "Contacts", 
    href: "/contacts", 
    icon: <Contact className="w-5 h-5" />,
  },
  { 
    label: "Timesheets", 
    href: "/timesheets", 
    icon: <Clock className="w-5 h-5" />,
    children: [
      { label: "Calendar View", href: "/timesheets" },
      { label: "List View", href: "/timesheets/list" },
    ]
  },
  { 
    label: "Planning", 
    href: "/planning", 
    icon: <Calendar className="w-5 h-5" />,
  },
  { 
    label: "Projects", 
    href: "/projects", 
    icon: <Briefcase className="w-5 h-5" />,
    children: [
      { label: "All Projects", href: "/projects" },
      { label: "Tasks", href: "/projects/tasks" },
    ]
  },
  { 
    label: "CRM", 
    href: "/crm", 
    icon: <Target className="w-5 h-5" />,
    children: [
      { label: "Pipeline", href: "/crm" },
      { label: "Opportunities", href: "/crm/opportunities" },
    ]
  },
  {
    label: "Sales",
    href: "/sales",
    icon: <ShoppingCart className="w-5 h-5" />,
  },
  {
    label: "Accounting",
    href: "/accounting",
    icon: <CreditCard className="w-5 h-5" />,
    children: [
      { label: "Invoices & Bills", href: "/accounting" },
      { label: "Payments", href: "/accounting/payments" },
    ]
  },
  {
    label: "Purchases",
    href: "/purchases",
    icon: <ShoppingBag className="w-5 h-5" />,
  },
  {
    label: "Knowledge Base",
    href: "/knowledge",
    icon: <BookOpen className="w-5 h-5" />,
  },
  {
    label: "Expenses",
    href: "/expenses",
    icon: <Receipt className="w-5 h-5" />,
  },
  {
    label: "Time Off",
    href: "/time-off",
    icon: <CalendarDays className="w-5 h-5" />,
  },
  {
    label: "Recruitment",
    href: "/recruitment",
    icon: <Users className="w-5 h-5" />,
  },
  {
    label: "Users",
    href: "/users",
    icon: <UserCheck className="w-5 h-5" />,
  },
  {
    label: "Marketing",
    href: "/marketing",
    icon: <Mail className="w-5 h-5" />,
  },
  {
    label: "Documents",
    href: "/documents",
    icon: <FileText className="w-5 h-5" />,
  },
  {
    label: "AI Assistant",
    href: "/ai-chat",
    icon: <Brain className="w-5 h-5" />,
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleExpand = (label: string) => {
    setExpanded(expanded === label ? null : label);
  };

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-odoo-purple text-white rounded-md"
      >
        {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 bg-odoo-purple text-white transition-transform duration-300 ease-in-out",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="p-4 border-b border-odoo-purple-light">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <span className="text-2xl">🚀</span>
            Odoo Doo
          </h1>
          <p className="text-xs text-white/60 mt-1">Data Browser</p>
        </div>

        <nav className="flex-1 overflow-y-auto py-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
            const isExpanded = expanded === item.label;

            return (
              <div key={item.label}>
                <Link
                  href={item.children ? "#" : item.href}
                  onClick={(e) => {
                    if (item.children) {
                      e.preventDefault();
                      toggleExpand(item.label);
                    } else {
                      setMobileOpen(false);
                    }
                  }}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 text-sm hover:bg-odoo-purple-dark transition-colors",
                    isActive && !item.children && "bg-odoo-purple-dark border-l-4 border-white"
                  )}
                >
                  {item.icon}
                  <span className="flex-1">{item.label}</span>
                  {item.children && (
                    <ChevronDown 
                      className={cn(
                        "w-4 h-4 transition-transform",
                        isExpanded && "rotate-180"
                      )} 
                    />
                  )}
                </Link>

                {/* Submenu */}
                {item.children && (
                  <div 
                    className={cn(
                      "overflow-hidden transition-all duration-200",
                      isExpanded ? "max-h-48" : "max-h-0"
                    )}
                  >
                    {item.children.map((child) => {
                      const isChildActive = pathname === child.href;
                      return (
                        <Link
                          key={child.label}
                          href={child.href}
                          onClick={() => setMobileOpen(false)}
                          className={cn(
                            "block px-12 py-2 text-sm hover:bg-odoo-purple-dark transition-colors",
                            isChildActive && "bg-odoo-purple-dark text-white"
                          )}
                        >
                          {child.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="p-4 border-t border-odoo-purple-light">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <span className="text-sm">👤</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">Admin User</p>
              <p className="text-xs text-white/60 truncate">admin@warecorp.com</p>
            </div>
            <Link href="/settings" onClick={() => setMobileOpen(false)}>
              <Settings className="w-5 h-5 text-white/60 hover:text-white cursor-pointer transition-colors" />
            </Link>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {mobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </>
  );
}
