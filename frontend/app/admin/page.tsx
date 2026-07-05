"use client";

/**
 * Premium Admin Dashboard Component
 * Renders stats cards, an upgraded Recent Businesses table with select-all,
 * bulk actions, filters, pagination, modals, and quick action/system health sidebars.
 */

import React, { useEffect, useState, useRef, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Download,
  Plus,
  Store,
  Layers,
  Users,
  CheckSquare,
  PlusCircle,
  MapPin,
  Send,
  Activity,
  Database,
  Search,
  CheckCircle,
  CheckCircle2,
  XCircle,
  Eye,
  Edit2,
  Trash2,
  Clock,
  ChevronLeft,
  ChevronRight,
  X,
  AlertTriangle,
  SlidersHorizontal,
  RotateCcw,
  FileDown,
  FileText,
} from "lucide-react";

import { adminService } from "@/services/admin";
import { businessService } from "@/services/business";
import { Business } from "@/types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getImageUrl = (url: string | null | undefined): string => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
  return `${backendUrl}${url}`;
};

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1560179707-f14e90ef3623?q=80&w=100&auto=format&fit=crop";

// ─── Status Badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: Business["status"] }) {
  if (status === "APPROVED") {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="h-3 w-3" />
        Approved
      </span>
    );
  }
  if (status === "PENDING") {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-200">
        <Clock className="h-3 w-3" />
        Pending
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-200">
      <XCircle className="h-3 w-3" />
      Rejected
    </span>
  );
}

// ─── View Details Modal ───────────────────────────────────────────────────────

function ViewModal({ biz, onClose }: { biz: Business; onClose: () => void }) {
  // Close on ESC
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-extrabold text-gray-900 text-base">Business Details</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal body */}
        <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Logo + Name */}
          <div className="flex items-center gap-4">
            <img
              src={getImageUrl(biz.logoUrl) || FALLBACK_IMG}
              alt={biz.name}
              className="h-16 w-16 rounded-2xl object-cover border border-gray-100 shadow-sm shrink-0"
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK_IMG; }}
            />
            <div>
              <h3 className="font-extrabold text-gray-900 text-lg leading-tight">{biz.name}</h3>
              <p className="text-xs text-gray-500 font-semibold mt-0.5">{biz.category?.name}</p>
              <div className="mt-1.5">
                <StatusBadge status={biz.status} />
              </div>
            </div>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            {[
              { label: "Owner", value: biz.ownerName },
              { label: "Email", value: biz.email },
              { label: "Phone", value: biz.phone },
              { label: "City", value: biz.city?.name },
              { label: "Area", value: biz.area?.name || "—" },
              { label: "Registered", value: biz.createdAt ? new Date(biz.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—" },
            ].map((row) => (
              <div key={row.label}>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{row.label}</p>
                <p className="font-semibold text-gray-800 mt-0.5 truncate">{row.value || "—"}</p>
              </div>
            ))}
          </div>

          {/* Address */}
          {biz.address && (
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Address</p>
              <p className="font-semibold text-gray-700 mt-0.5 text-sm">{biz.address}</p>
            </div>
          )}

          {/* Description */}
          {biz.description && (
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Description</p>
              <p className="text-gray-600 mt-0.5 text-sm leading-relaxed line-clamp-4">{biz.description}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex justify-end">
          <button
            onClick={onClose}
            className="bg-slate-100 hover:bg-slate-200 text-gray-700 font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Reject Modal ─────────────────────────────────────────────────────────────

function RejectModal({
  biz,
  reason,
  onReasonChange,
  onConfirm,
  onClose,
  loading,
}: {
  biz: Business;
  reason: string;
  onReasonChange: (v: string) => void;
  onConfirm: () => void;
  onClose: () => void;
  loading: boolean;
}) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
          <div className="p-2 bg-red-50 text-red-500 rounded-xl">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-extrabold text-gray-900 text-base">Reject Business</h2>
            <p className="text-xs text-gray-400 font-medium mt-0.5 truncate max-w-xs">{biz.name}</p>
          </div>
        </div>

        <div className="px-6 py-5 space-y-3">
          <p className="text-sm text-gray-600">
            Are you sure you want to <span className="font-bold text-red-600">reject</span> this business listing? You may optionally provide a reason.
          </p>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Rejection Reason <span className="text-gray-300">(optional)</span>
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => onReasonChange(e.target.value)}
              placeholder="e.g. Incomplete information, duplicate listing..."
              className="mt-1.5 w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 resize-none transition-all"
            />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="bg-slate-100 hover:bg-slate-200 text-gray-700 font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl cursor-pointer transition-colors flex items-center gap-1.5 shadow-sm"
          >
            {loading ? (
              <div className="animate-spin h-3 w-3 border-t-2 border-b-2 border-white rounded-full" />
            ) : (
              <XCircle className="h-4 w-4" />
            )}
            Confirm Reject
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Dashboard Component ─────────────────────────────────────────────────

export default function AdminDashboard() {
  // ── Analytics state ──
  const [stats, setStats] = useState({
    totalBusinesses: 0,
    pendingBusinesses: 0,
    approvedBusinesses: 0,
    rejectedBusinesses: 0,
    totalCategories: 0,
    totalCities: 0,
    totalUsers: 0,
    totalEnquiries: 0,
    totalLeads: 0,
    newLeads: 0,
  });
  const [recentBusinesses, setRecentBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ── Table: selection state ──
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const selectAllRef = useRef<HTMLInputElement>(null);

  // ── Table: filter / sort state ──
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterCity, setFilterCity] = useState("");
  const [sortOrder, setSortOrder] = useState<"latest" | "oldest">("latest");

  // ── Table: pagination ──
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // ── Modals ──
  const [viewBusiness, setViewBusiness] = useState<Business | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Business | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  // ── Action loading ──
  const [actionLoading, setActionLoading] = useState(false);
  const [bulkLoading, setBulkLoading] = useState(false);

  // ─────────────────────────────────────────────────────────────────────────────
  // Data fetch
  // ─────────────────────────────────────────────────────────────────────────────

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getDashboardStats();
      setStats(res.stats);
      setRecentBusinesses(res.recentBusinesses || []);
      setError("");
    } catch (err) {
      console.error("Dashboard stats fetch error:", err);
      setError("Failed to fetch dashboard statistics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  // ─────────────────────────────────────────────────────────────────────────────
  // Select-all indeterminate state
  // ─────────────────────────────────────────────────────────────────────────────

  const filteredBusinesses = useMemo(() => {
    let data = [...recentBusinesses];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      data = data.filter((b) => b.name.toLowerCase().includes(q));
    }
    if (filterStatus) data = data.filter((b) => b.status === filterStatus);
    if (filterCategory) data = data.filter((b) => b.category?.name === filterCategory);
    if (filterCity) data = data.filter((b) => b.city?.name === filterCity);

    data.sort((a, b) => {
      const da = new Date(a.createdAt).getTime();
      const db = new Date(b.createdAt).getTime();
      return sortOrder === "latest" ? db - da : da - db;
    });

    return data;
  }, [recentBusinesses, searchQuery, filterStatus, filterCategory, filterCity, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredBusinesses.length / rowsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedBusinesses = filteredBusinesses.slice(
    (safeCurrentPage - 1) * rowsPerPage,
    safeCurrentPage * rowsPerPage
  );

  // Reset page when filters change
  useEffect(() => { setCurrentPage(1); }, [searchQuery, filterStatus, filterCategory, filterCity, sortOrder, rowsPerPage]);

  // Sync indeterminate state
  useEffect(() => {
    if (!selectAllRef.current) return;
    const total = paginatedBusinesses.length;
    const selected = paginatedBusinesses.filter((b) => selectedIds.has(b.id)).length;
    selectAllRef.current.checked = total > 0 && selected === total;
    selectAllRef.current.indeterminate = selected > 0 && selected < total;
  }, [selectedIds, paginatedBusinesses]);

  // Unique filter options
  const uniqueCategories = useMemo(() => {
    const seen = new Set<string>();
    recentBusinesses.forEach((b) => { if (b.category?.name) seen.add(b.category.name); });
    return Array.from(seen).sort();
  }, [recentBusinesses]);

  const uniqueCities = useMemo(() => {
    const seen = new Set<string>();
    recentBusinesses.forEach((b) => { if (b.city?.name) seen.add(b.city.name); });
    return Array.from(seen).sort();
  }, [recentBusinesses]);

  // ─────────────────────────────────────────────────────────────────────────────
  // Selection handlers
  // ─────────────────────────────────────────────────────────────────────────────

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        paginatedBusinesses.forEach((b) => next.add(b.id));
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        paginatedBusinesses.forEach((b) => next.delete(b.id));
        return next;
      });
    }
  };

  const handleRowSelect = (id: number, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // Row actions
  // ─────────────────────────────────────────────────────────────────────────────

  const handleApprove = async (biz: Business) => {
    if (!window.confirm(`Are you sure you want to approve "${biz.name}"?`)) return;
    try {
      setActionLoading(true);
      await businessService.approveBusiness(biz.id, "APPROVED");
      await fetchStats();
    } catch (err) {
      console.error("Approve error:", err);
      alert("Failed to approve business.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenReject = (biz: Business) => {
    setRejectTarget(biz);
    setRejectReason("");
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget) return;
    try {
      setActionLoading(true);
      await businessService.approveBusiness(rejectTarget.id, "REJECTED");
      setRejectTarget(null);
      setRejectReason("");
      await fetchStats();
    } catch (err) {
      console.error("Reject error:", err);
      alert("Failed to reject business.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (biz: Business) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${biz.name}"? This cannot be undone.`)) return;
    try {
      setActionLoading(true);
      await businessService.deleteBusiness(biz.id);
      setSelectedIds((prev) => { const n = new Set(prev); n.delete(biz.id); return n; });
      await fetchStats();
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete business.");
    } finally {
      setActionLoading(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // Bulk actions
  // ─────────────────────────────────────────────────────────────────────────────

  const selectedList = recentBusinesses.filter((b) => selectedIds.has(b.id));

  const handleBulkApprove = async () => {
    if (!window.confirm(`Approve ${selectedIds.size} selected business(es)?`)) return;
    setBulkLoading(true);
    for (const id of Array.from(selectedIds)) {
      try { await businessService.approveBusiness(id, "APPROVED"); } catch { /* continue */ }
    }
    setSelectedIds(new Set());
    await fetchStats();
    setBulkLoading(false);
  };

  const handleBulkReject = async () => {
    if (!window.confirm(`Reject ${selectedIds.size} selected business(es)?`)) return;
    setBulkLoading(true);
    for (const id of Array.from(selectedIds)) {
      try { await businessService.approveBusiness(id, "REJECTED"); } catch { /* continue */ }
    }
    setSelectedIds(new Set());
    await fetchStats();
    setBulkLoading(false);
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Permanently delete ${selectedIds.size} selected business(es)? This cannot be undone.`)) return;
    setBulkLoading(true);
    for (const id of Array.from(selectedIds)) {
      try { await businessService.deleteBusiness(id); } catch { /* continue */ }
    }
    setSelectedIds(new Set());
    await fetchStats();
    setBulkLoading(false);
  };

  const handleExportCSV = () => {
    const rows = selectedList.length > 0 ? selectedList : filteredBusinesses;
    const headers = ["ID", "Name", "Owner", "Email", "Phone", "Category", "City", "Status", "Created At"];
    const csvRows = [
      headers.join(","),
      ...rows.map((b) =>
        [
          b.id,
          `"${b.name.replace(/"/g, '""')}"`,
          `"${b.ownerName.replace(/"/g, '""')}"`,
          b.email,
          b.phone,
          b.category?.name || "",
          b.city?.name || "",
          b.status,
          b.createdAt ? new Date(b.createdAt).toLocaleDateString("en-IN") : "",
        ].join(",")
      ),
    ];
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `businesses_export_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDummyAction = (actionName: string) => {
    alert(`Quick Action triggered: ${actionName}. This is a dashboard shortcut template.`);
  };

  const resetFilters = () => {
    setSearchQuery("");
    setFilterStatus("");
    setFilterCategory("");
    setFilterCity("");
    setSortOrder("latest");
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // Render guards
  // ─────────────────────────────────────────────────────────────────────────────

  // Stats skeleton card
  const StatSkeleton = () => (
    <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm space-y-4 animate-pulse">
      <div className="flex justify-between items-start">
        <div className="h-11 w-11 bg-slate-100 rounded-xl" />
        <div className="h-5 w-16 bg-slate-100 rounded-full" />
      </div>
      <div className="space-y-2">
        <div className="h-3 w-24 bg-slate-100 rounded" />
        <div className="h-8 w-20 bg-slate-200 rounded" />
      </div>
    </div>
  );

  if (error) {
    return (
      <div className="bg-red-50 text-red-800 p-4 rounded-xl border border-red-100 text-sm font-semibold max-w-lg mx-auto mt-10">
        {error}
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // Pagination helpers
  // ─────────────────────────────────────────────────────────────────────────────

  const pageNumbers = (() => {
    const pages: number[] = [];
    const delta = 2;
    for (let i = Math.max(1, safeCurrentPage - delta); i <= Math.min(totalPages, safeCurrentPage + delta); i++) {
      pages.push(i);
    }
    return pages;
  })();

  const startItem = filteredBusinesses.length === 0 ? 0 : (safeCurrentPage - 1) * rowsPerPage + 1;
  const endItem = Math.min(safeCurrentPage * rowsPerPage, filteredBusinesses.length);

  // ─────────────────────────────────────────────────────────────────────────────
  // JSX
  // ─────────────────────────────────────────────────────────────────────────────

  return (
    <>
      {/* ── Modals ────────────────────────────────────────────────────────── */}
      {viewBusiness && (
        <ViewModal biz={viewBusiness} onClose={() => setViewBusiness(null)} />
      )}
      {rejectTarget && (
        <RejectModal
          biz={rejectTarget}
          reason={rejectReason}
          onReasonChange={setRejectReason}
          onConfirm={handleConfirmReject}
          onClose={() => { setRejectTarget(null); setRejectReason(""); }}
          loading={actionLoading}
        />
      )}

      <div className="space-y-6">

        {/* 1. Header welcome banner */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Welcome back, Admin</h1>
            <p className="text-gray-500 mt-1 text-sm font-medium">Here is what&apos;s happening with TodayFix.in today.</p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={() => handleDummyAction("Export Report")}
              className="flex-1 sm:flex-none bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
            >
              <Download className="h-4 w-4 text-gray-500" />
              <span>Export Report</span>
            </button>
            <button
              onClick={() => handleDummyAction("New Action")}
              className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm shadow-blue-100"
            >
              <Plus className="h-4 w-4" />
              <span>New Action</span>
            </button>
          </div>
        </div>

        {/* 2. Eight Analytics Cards (2 rows × 4) */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => <StatSkeleton key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

            {/* Total Businesses */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Store className="h-5 w-5" /></div>
                <span className="bg-blue-50 text-blue-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-100/60">All</span>
              </div>
              <div>
                <p className="text-[11px] font-extrabold text-gray-400 uppercase tracking-wide">Total Businesses</p>
                <h3 className="text-3xl font-extrabold text-gray-800 tracking-tight mt-1">{stats.totalBusinesses.toLocaleString()}</h3>
              </div>
            </div>

            {/* Approved Businesses */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl"><CheckCircle className="h-5 w-5" /></div>
                <span className="bg-emerald-50 text-emerald-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-100/60">Active</span>
              </div>
              <div>
                <p className="text-[11px] font-extrabold text-gray-400 uppercase tracking-wide">Approved</p>
                <h3 className="text-3xl font-extrabold text-gray-800 tracking-tight mt-1">{stats.approvedBusinesses.toLocaleString()}</h3>
              </div>
            </div>

            {/* Pending Businesses */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <div className="p-3 bg-amber-50 text-amber-500 rounded-xl"><Clock className="h-5 w-5" /></div>
                {stats.pendingBusinesses > 0 ? (
                  <span className="bg-amber-50 text-amber-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-100/60">Action Needed</span>
                ) : (
                  <span className="bg-slate-100 text-slate-500 text-[10px] font-bold px-2 py-0.5 rounded-full border border-slate-200/60">Clear</span>
                )}
              </div>
              <div>
                <p className="text-[11px] font-extrabold text-gray-400 uppercase tracking-wide">Pending Review</p>
                <h3 className="text-3xl font-extrabold text-gray-800 tracking-tight mt-1">{stats.pendingBusinesses.toLocaleString()}</h3>
              </div>
            </div>

            {/* Rejected Businesses */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <div className="p-3 bg-red-50 text-red-500 rounded-xl"><XCircle className="h-5 w-5" /></div>
                <span className="bg-red-50 text-red-500 text-[10px] font-bold px-2 py-0.5 rounded-full border border-red-100/60">Rejected</span>
              </div>
              <div>
                <p className="text-[11px] font-extrabold text-gray-400 uppercase tracking-wide">Rejected</p>
                <h3 className="text-3xl font-extrabold text-gray-800 tracking-tight mt-1">{stats.rejectedBusinesses.toLocaleString()}</h3>
              </div>
            </div>

            {/* Total Users */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl"><Users className="h-5 w-5" /></div>
                <span className="bg-indigo-50 text-indigo-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-indigo-100/60">Registered</span>
              </div>
              <div>
                <p className="text-[11px] font-extrabold text-gray-400 uppercase tracking-wide">Total Users</p>
                <h3 className="text-3xl font-extrabold text-gray-800 tracking-tight mt-1">{stats.totalUsers.toLocaleString()}</h3>
              </div>
            </div>

            {/* Total Enquiries */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <div className="p-3 bg-violet-50 text-violet-600 rounded-xl"><CheckSquare className="h-5 w-5" /></div>
                {stats.totalEnquiries > 0 ? (
                  <span className="bg-violet-50 text-violet-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-violet-100/60">Received</span>
                ) : (
                  <span className="bg-slate-100 text-slate-500 text-[10px] font-bold px-2 py-0.5 rounded-full border border-slate-200/60">None yet</span>
                )}
              </div>
              <div>
                <p className="text-[11px] font-extrabold text-gray-400 uppercase tracking-wide">Total Enquiries</p>
                <h3 className="text-3xl font-extrabold text-gray-800 tracking-tight mt-1">{stats.totalEnquiries.toLocaleString()}</h3>
              </div>
            </div>

            {/* Total Leads */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <div className="p-3 bg-violet-50 text-violet-600 rounded-xl"><FileText className="h-5 w-5" /></div>
                {stats.totalLeads > 0 ? (
                  <span className="bg-violet-50 text-violet-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-violet-100/60">Active Tickets</span>
                ) : (
                  <span className="bg-slate-100 text-slate-500 text-[10px] font-bold px-2 py-0.5 rounded-full border border-slate-200/60">None</span>
                )}
              </div>
              <div>
                <p className="text-[11px] font-extrabold text-gray-400 uppercase tracking-wide">Total Leads</p>
                <h3 className="text-3xl font-extrabold text-gray-800 tracking-tight mt-1">{stats.totalLeads.toLocaleString()}</h3>
              </div>
            </div>

            {/* Cities */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <div className="p-3 bg-teal-50 text-teal-600 rounded-xl"><MapPin className="h-5 w-5" /></div>
                <span className="bg-teal-50 text-teal-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-teal-100/60">Covered</span>
              </div>
              <div>
                <p className="text-[11px] font-extrabold text-gray-400 uppercase tracking-wide">Cities</p>
                <h3 className="text-3xl font-extrabold text-gray-800 tracking-tight mt-1">{stats.totalCities.toLocaleString()}</h3>
              </div>
            </div>

          </div>
        )}

        {/* 3. Main Dashboard Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Recent Businesses (2 cols) ──────────────────────────────────── */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200/80 shadow-sm flex flex-col overflow-hidden">

            {/* Table Card Header */}
            <div className="px-5 py-4 flex justify-between items-center border-b border-gray-100 shrink-0">
              <div>
                <h3 className="font-extrabold text-gray-800 text-sm tracking-wide uppercase">Recent Businesses</h3>
                <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                  {filteredBusinesses.length} of {recentBusinesses.length} total
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportCSV}
                  title="Export CSV"
                  className="p-2 rounded-xl border border-gray-100 text-gray-400 hover:text-blue-600 hover:border-blue-100 hover:bg-blue-50/30 transition-colors cursor-pointer"
                >
                  <FileDown className="h-4 w-4" />
                </button>
                <Link href="/admin/businesses" className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-xl border border-blue-100">
                  View All
                </Link>
              </div>
            </div>

            {/* ── Search & Filters Row ──────────────────────────────────────── */}
            <div className="px-5 py-3 bg-slate-50/60 border-b border-gray-100 shrink-0">
              <div className="flex flex-wrap gap-2 items-center">
                {/* Search */}
                <div className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-xl px-3 py-1.5 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-50 transition-all flex-1 min-w-[150px]">
                  <Search className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name..."
                    className="bg-transparent text-xs focus:outline-none text-gray-700 w-full"
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery("")} className="text-gray-300 hover:text-gray-500 cursor-pointer">
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                {/* Status filter */}
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="bg-white border border-gray-200 rounded-xl px-2.5 py-1.5 text-xs text-gray-600 focus:outline-none focus:border-blue-400 cursor-pointer font-semibold"
                >
                  <option value="">All Statuses</option>
                  <option value="APPROVED">Approved</option>
                  <option value="PENDING">Pending</option>
                  <option value="REJECTED">Rejected</option>
                </select>

                {/* Category filter */}
                {uniqueCategories.length > 0 && (
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="bg-white border border-gray-200 rounded-xl px-2.5 py-1.5 text-xs text-gray-600 focus:outline-none focus:border-blue-400 cursor-pointer font-semibold"
                  >
                    <option value="">All Categories</option>
                    {uniqueCategories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                )}

                {/* City filter */}
                {uniqueCities.length > 0 && (
                  <select
                    value={filterCity}
                    onChange={(e) => setFilterCity(e.target.value)}
                    className="bg-white border border-gray-200 rounded-xl px-2.5 py-1.5 text-xs text-gray-600 focus:outline-none focus:border-blue-400 cursor-pointer font-semibold"
                  >
                    <option value="">All Cities</option>
                    {uniqueCities.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                )}

                {/* Sort */}
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as "latest" | "oldest")}
                  className="bg-white border border-gray-200 rounded-xl px-2.5 py-1.5 text-xs text-gray-600 focus:outline-none focus:border-blue-400 cursor-pointer font-semibold"
                >
                  <option value="latest">Latest First</option>
                  <option value="oldest">Oldest First</option>
                </select>

                {/* Reset */}
                {(searchQuery || filterStatus || filterCategory || filterCity || sortOrder !== "latest") && (
                  <button
                    onClick={resetFilters}
                    className="flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-blue-600 bg-white border border-gray-200 hover:border-blue-200 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* ── Bulk Actions Toolbar ──────────────────────────────────────── */}
            {selectedIds.size > 0 && (
              <div className="px-5 py-2.5 bg-blue-600 flex flex-wrap items-center gap-3 shrink-0">
                <span className="text-white font-extrabold text-xs flex items-center gap-1.5">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  {selectedIds.size} Selected
                </span>
                <div className="flex items-center gap-2 ml-auto flex-wrap">
                  <button
                    onClick={handleBulkApprove}
                    disabled={bulkLoading}
                    className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1"
                  >
                    <CheckCircle className="h-3.5 w-3.5" /> Approve All
                  </button>
                  <button
                    onClick={handleBulkReject}
                    disabled={bulkLoading}
                    className="bg-red-500 hover:bg-red-400 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject All
                  </button>
                  <button
                    onClick={handleBulkDelete}
                    disabled={bulkLoading}
                    className="bg-white/20 hover:bg-white/30 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                  <button
                    onClick={handleExportCSV}
                    className="bg-white/20 hover:bg-white/30 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1"
                  >
                    <FileDown className="h-3.5 w-3.5" /> Export
                  </button>
                  <button
                    onClick={() => setSelectedIds(new Set())}
                    className="text-white/70 hover:text-white transition-colors cursor-pointer ml-1"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ── Table ────────────────────────────────────────────────────── */}
            <div className="flex-1 overflow-hidden">
              {filteredBusinesses.length === 0 ? (
                /* Empty State */
                <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                  <div className="p-5 bg-slate-100 rounded-full mb-4">
                    <Store className="h-10 w-10 text-slate-400" />
                  </div>
                  <h4 className="font-extrabold text-gray-700 text-base">No Businesses Found</h4>
                  <p className="text-sm text-gray-400 mt-1 max-w-xs">
                    {searchQuery || filterStatus || filterCategory || filterCity
                      ? "Try adjusting your search or filter criteria."
                      : "No recent business registrations yet."}
                  </p>
                  {(searchQuery || filterStatus || filterCategory || filterCity) && (
                    <button
                      onClick={resetFilters}
                      className="mt-4 bg-blue-600 text-white text-xs font-bold px-5 py-2 rounded-xl cursor-pointer hover:bg-blue-700 transition-colors"
                    >
                      Reset Filters
                    </button>
                  )}
                  {!searchQuery && !filterStatus && !filterCategory && !filterCity && (
                    <Link
                      href="/admin/businesses"
                      className="mt-4 bg-blue-600 text-white text-xs font-bold px-5 py-2 rounded-xl hover:bg-blue-700 transition-colors inline-block"
                    >
                      Manage Businesses
                    </Link>
                  )}
                </div>
              ) : (
                <div className="overflow-auto">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead className="sticky top-0 z-10 bg-slate-50 border-b border-gray-100">
                      <tr>
                        {/* Select All */}
                        <th className="w-9 px-3 py-3 text-center">
                          <input
                            ref={selectAllRef}
                            type="checkbox"
                            onChange={(e) => handleSelectAll(e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                        </th>
                        <th className="px-3 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Business</th>
                        <th className="px-3 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider hidden md:table-cell">Category</th>
                        <th className="px-3 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider hidden lg:table-cell">City</th>
                        <th className="px-3 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                        <th className="px-3 py-3 text-right text-xs font-bold text-gray-400 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-gray-700">
                      {paginatedBusinesses.map((biz, idx) => {
                        const isSelected = selectedIds.has(biz.id);
                        return (
                          <tr
                            key={biz.id}
                            className={`transition-colors group ${
                              isSelected
                                ? "bg-blue-50/60"
                                : idx % 2 === 0
                                ? "bg-white hover:bg-blue-50/20"
                                : "bg-slate-50/40 hover:bg-blue-50/20"
                            }`}
                          >
                            {/* Checkbox */}
                            <td className="w-9 px-3 py-3 text-center">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={(e) => handleRowSelect(biz.id, e.target.checked)}
                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                              />
                            </td>

                            {/* Business Name + Logo */}
                            <td className="px-3 py-3">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <img
                                  src={getImageUrl(biz.logoUrl) || FALLBACK_IMG}
                                  alt={biz.name}
                                  className="h-8 w-8 object-cover rounded-lg border border-gray-100 shadow-sm shrink-0"
                                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK_IMG; }}
                                />
                                <div className="min-w-0">
                                  <p className="font-bold text-gray-900 truncate max-w-[130px] text-xs leading-snug">{biz.name}</p>
                                  <p className="text-[10px] text-gray-400 font-semibold truncate max-w-[130px] md:hidden">{biz.category?.name}</p>
                                </div>
                              </div>
                            </td>

                            {/* Category */}
                            <td className="px-3 py-3 hidden md:table-cell">
                              <span className="text-xs font-semibold text-gray-500 truncate max-w-[100px] block">{biz.category?.name || "—"}</span>
                            </td>

                            {/* City */}
                            <td className="px-3 py-3 hidden lg:table-cell">
                              <span className="text-xs font-semibold text-gray-500 truncate max-w-[80px] block">{biz.city?.name || "—"}</span>
                            </td>

                            {/* Status Badge */}
                            <td className="px-3 py-3">
                              <StatusBadge status={biz.status} />
                            </td>

                            {/* Actions */}
                            <td className="px-3 py-3 text-right">
                              <div className="flex items-center justify-end gap-1">
                                {/* Approve */}
                                {biz.status !== "APPROVED" && (
                                  <button
                                    onClick={() => handleApprove(biz)}
                                    disabled={actionLoading}
                                    title="Approve"
                                    className="p-1.5 rounded-lg text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50 border border-transparent hover:border-emerald-100 transition-all cursor-pointer"
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                  </button>
                                )}

                                {/* Reject */}
                                {biz.status !== "REJECTED" && (
                                  <button
                                    onClick={() => handleOpenReject(biz)}
                                    disabled={actionLoading}
                                    title="Reject"
                                    className="p-1.5 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 transition-all cursor-pointer"
                                  >
                                    <XCircle className="h-4 w-4" />
                                  </button>
                                )}

                                {/* View */}
                                <button
                                  onClick={() => setViewBusiness(biz)}
                                  title="View Details"
                                  className="p-1.5 rounded-lg text-blue-400 hover:text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-100 transition-all cursor-pointer"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>

                                {/* Edit */}
                                <Link
                                  href="/admin/businesses"
                                  title="Edit"
                                  className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 border border-transparent hover:border-gray-200 transition-all inline-flex"
                                >
                                  <Edit2 className="h-4 w-4" />
                                </Link>

                                {/* Delete */}
                                <button
                                  onClick={() => handleDelete(biz)}
                                  disabled={actionLoading}
                                  title="Delete"
                                  className="p-1.5 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 transition-all cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* ── Pagination Footer ─────────────────────────────────────────── */}
            {filteredBusinesses.length > 0 && (
              <div className="px-5 py-3 border-t border-gray-100 bg-slate-50/30 flex flex-wrap items-center justify-between gap-3 shrink-0">
                {/* Info + rows per page */}
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="font-semibold">
                    Showing {startItem}–{endItem} of {filteredBusinesses.length}
                  </span>
                  <span className="text-gray-300">|</span>
                  <select
                    value={rowsPerPage}
                    onChange={(e) => { setRowsPerPage(Number(e.target.value)); setCurrentPage(1); }}
                    className="bg-white border border-gray-200 rounded-lg px-2 py-1 text-xs text-gray-600 focus:outline-none cursor-pointer font-semibold"
                  >
                    <option value={10}>10 / page</option>
                    <option value={25}>25 / page</option>
                    <option value={50}>50 / page</option>
                    <option value={100}>100 / page</option>
                  </select>
                </div>

                {/* Page navigation */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={safeCurrentPage === 1}
                    className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>

                  {pageNumbers.map((pn) => (
                    <button
                      key={pn}
                      onClick={() => setCurrentPage(pn)}
                      className={`min-w-[28px] h-7 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                        pn === safeCurrentPage
                          ? "bg-blue-600 border-blue-600 text-white shadow-sm"
                          : "border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-600 bg-white"
                      }`}
                    >
                      {pn}
                    </button>
                  ))}

                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={safeCurrentPage === totalPages}
                    className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* ── Right Sidebar (1 col) ─────────────────────────────────────── */}
          <div className="space-y-6">

            {/* Quick Actions */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm space-y-5">
              <h3 className="font-extrabold text-gray-800 text-sm tracking-wide uppercase border-b border-gray-50 pb-3">
                Quick Actions
              </h3>
              <div className="space-y-3">
                <Link
                  href="/admin/categories"
                  className="flex items-center justify-between p-3.5 border border-gray-100 hover:border-blue-100 hover:bg-blue-50/10 rounded-xl transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-100/50 transition-colors">
                      <PlusCircle className="h-5 w-5" />
                    </div>
                    <div className="text-left">
                      <div className="text-xs font-bold text-gray-800">Add Category</div>
                      <div className="text-[10px] text-gray-400 font-semibold mt-0.5">Create a new business category</div>
                    </div>
                  </div>
                  <Plus className="h-4 w-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                </Link>

                <Link
                  href="/admin/cities"
                  className="flex items-center justify-between p-3.5 border border-gray-100 hover:border-blue-100 hover:bg-blue-50/10 rounded-xl transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-100/50 transition-colors">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div className="text-left">
                      <div className="text-xs font-bold text-gray-800">Add City</div>
                      <div className="text-[10px] text-gray-400 font-semibold mt-0.5">Expand service areas</div>
                    </div>
                  </div>
                  <Plus className="h-4 w-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                </Link>

                <button
                  onClick={() => handleDummyAction("Send Broadcast")}
                  className="w-full flex items-center justify-between p-3.5 border border-gray-100 hover:border-blue-100 hover:bg-blue-50/10 rounded-xl transition-all group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-100/50 transition-colors">
                      <Send className="h-5 w-5" />
                    </div>
                    <div className="text-left">
                      <div className="text-xs font-bold text-gray-800">Send Broadcast</div>
                      <div className="text-[10px] text-gray-400 font-semibold mt-0.5">Notify all business owners</div>
                    </div>
                  </div>
                  <Plus className="h-4 w-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                </button>
              </div>
            </div>

            {/* System Health */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm space-y-4">
              <h3 className="font-extrabold text-gray-400 text-[10px] tracking-wider uppercase border-b border-gray-50 pb-2">
                System Health
              </h3>
              <div className="space-y-3.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-gray-500 flex items-center gap-1.5">
                    <Activity className="h-3.5 w-3.5 text-gray-400" />
                    <span>API Server</span>
                  </span>
                  <span className="flex items-center gap-1.5 font-semibold text-emerald-600">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>Operational</span>
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-gray-500 flex items-center gap-1.5">
                    <Database className="h-3.5 w-3.5 text-gray-400" />
                    <span>Database</span>
                  </span>
                  <span className="flex items-center gap-1.5 font-semibold text-emerald-600">
                    <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                    <span>Operational</span>
                  </span>
                </div>
                <div className="pt-2 space-y-2">
                  <div className="flex justify-between text-[11px] font-bold text-gray-400">
                    <span>Storage Capacity</span>
                    <span className="text-gray-700">85% used</span>
                  </div>
                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full w-[85%] rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </>
  );
}
