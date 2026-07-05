"use client";

/**
 * Premium Admin Panel Layout Component
 * Gated administrative panel matching the layout theme, colors, and structure of the mock design.
 */

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { adminService } from "../../services/admin";
import {
  Wrench,
  LayoutDashboard,
  Briefcase,
  Users,
  FileText,
  HelpCircle,
  LogOut,
  Search,
  Bell,
  ShieldAlert,
  BarChart2,
  Settings,
  MapPin
} from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  // Authentication states
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [newLeadsCount, setNewLeadsCount] = useState<number>(0);

  useEffect(() => {
    const checkAdmin = async () => {
      const storedUser = localStorage.getItem("todayfix_user");
      const storedToken = localStorage.getItem("todayfix_token");

      if (storedUser && storedToken) {
        const user = JSON.parse(storedUser);
        if (user.role === "ADMIN") {
          setIsAdmin(true);
          try {
            const statsRes = await adminService.getDashboardStats();
            if (statsRes.success && statsRes.stats) {
              setNewLeadsCount(statsRes.stats.newLeads || 0);
            }
          } catch (err) {
            console.error("Layout fetch stats error:", err);
          }
        } else {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    };

    checkAdmin();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("todayfix_token");
    localStorage.removeItem("todayfix_user");
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-40 flex-grow">
        <div className="animate-spin rounded-full h-12 w-10 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Access Denied Banner if not Admin
  if (isAdmin === false) {
    return (
      <div className="flex-grow flex items-center justify-center p-6 bg-slate-50">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl border border-gray-100 shadow-xl text-center space-y-4">
          <div className="flex justify-center text-red-500">
            <ShieldAlert className="h-14 w-14" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Access Denied</h2>
          <p className="text-gray-500 text-sm leading-relaxed">
            You do not have administrative privileges to access this panel. Log in with the admin credentials:
            <br />
            <strong className="text-gray-800">admin@todayfix.in</strong> / <strong className="text-gray-800">Password123</strong>
          </p>
          <Link
            href="/login"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl transition-colors cursor-pointer"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const sidebarLinks = [
    { name: "Dashboard", href: "/admin", icon: <LayoutDashboard className="h-5 w-5" /> },
    { name: "Businesses", href: "/admin/businesses", icon: <Briefcase className="h-5 w-5" /> },
    { name: "Leads", href: "/admin/leads", icon: <FileText className="h-5 w-5" /> },
    { name: "Cities", href: "/admin/cities", icon: <MapPin className="h-5 w-5" /> },
    { name: "Areas", href: "/admin/areas", icon: <MapPin className="h-5 w-5" /> },
    { name: "Users", href: "/admin/users", icon: <Users className="h-5 w-5" /> },
    { name: "Analytics", href: "/admin/analytics", icon: <BarChart2 className="h-5 w-5" />, isDummy: true },
    { name: "Settings", href: "/admin/settings", icon: <Settings className="h-5 w-5" />, isDummy: true },
  ];

  return (
    <div className="flex flex-col md:flex-row flex-grow min-h-screen bg-slate-50">
      
      {/* 1. Light-Themed Left Sidebar Panel */}
      <aside className="w-full md:w-64 bg-slate-100 text-gray-600 border-r border-gray-200 shrink-0 flex flex-col justify-between p-4 min-h-screen">
        <div>
          {/* Sidebar Header */}
          <div className="px-3 py-4 flex flex-col gap-0.5 mb-6">
            <span className="text-xl font-extrabold text-gray-800 tracking-tight">Admin Panel</span>
            <span className="text-[10px] text-gray-400 font-extrabold tracking-wider uppercase">Management Console</span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {sidebarLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.isDummy ? "#" : link.href}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-blue-50 text-blue-700 font-bold"
                      : "text-gray-500 hover:bg-gray-200/50 hover:text-gray-800"
                  }`}
                  onClick={(e) => {
                    if (link.isDummy) {
                      e.preventDefault();
                      alert(`${link.name} panel integration details: This is a prototype route template.`);
                    }
                  }}
                >
                  <div className="flex items-center gap-3">
                    {link.icon}
                    <span>{link.name}</span>
                  </div>
                  {link.name === "Leads" && newLeadsCount > 0 && (
                    <span className="bg-red-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0">
                      {newLeadsCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Panel controls */}
        <div className="space-y-4 pt-4 border-t border-gray-200/60 mt-auto">
          {/* Create Listing Shortcut */}
          <Link
            href="/list-your-business"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-center py-2.5 rounded-lg text-sm block transition-all shadow-sm shadow-blue-200 cursor-pointer"
          >
            New Listing
          </Link>

          {/* Help link */}
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); alert("Documentation manual: Please refer to workspace README.md"); }}
            className="flex items-center gap-3 px-4 py-2 text-sm text-gray-500 hover:text-gray-800 transition-colors"
          >
            <HelpCircle className="h-4.5 w-4.5" />
            <span>Help</span>
          </a>

          {/* Logout button */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-500 hover:text-red-600 transition-colors cursor-pointer"
          >
            <LogOut className="h-4.5 w-4.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* 2. Right Column: Main Viewport + Sticky Header bar */}
      <div className="flex-1 flex flex-col min-h-screen">
        
        {/* Header Bar */}
        <header className="h-16 border-b border-gray-200 bg-white flex items-center justify-between px-6 md:px-8 shrink-0">
          
          {/* Search Box */}
          <div className="relative w-80 hidden md:block">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Global search..."
              className="w-full bg-slate-50 border border-gray-200 rounded-full pl-9 pr-4 py-1.5 text-xs focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
            />
          </div>

          {/* Header Controls */}
          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <div className="relative p-1 hover:bg-gray-50 rounded-full cursor-pointer" onClick={() => router.push("/admin/leads")}>
              <Bell className="h-5 w-5 text-gray-500" />
              {newLeadsCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-red-500 text-white text-[8px] font-bold flex items-center justify-center animate-pulse">
                  {newLeadsCount}
                </span>
              )}
            </div>
          </div>
        </header>

        {/* Dashboard Main Content area */}
        <main className="flex-grow p-6 md:p-8 bg-slate-50">
          {children}
        </main>
      </div>

    </div>
  );
}
