"use client";

/**
 * Admin Support Leads Management Console
 * Allows administrators to search, filter, update status, view details, and delete support ticket submissions.
 */

import React, { useEffect, useState } from "react";
import {
  FileText,
  Search,
  Trash2,
  Eye,
  Calendar,
  Mail,
  Phone,
  User,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  SlidersHorizontal
} from "lucide-react";
import { contactService } from "../../../services/contact";
import { ContactLead } from "../../../types";

// ─── Status Badge Component ──────────────────────────────────────────────────
function StatusBadge({ status }: { status: ContactLead["status"] }) {
  if (status === "Resolved") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="h-3 w-3" />
        Resolved
      </span>
    );
  }
  if (status === "In Progress") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
        <Clock className="h-3 w-3" />
        In Progress
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 animate-pulse">
      <AlertCircle className="h-3 w-3" />
      New
    </span>
  );
}

// ─── Detail Modal Component ──────────────────────────────────────────────────
interface ViewLeadModalProps {
  lead: ContactLead;
  onClose: () => void;
  onStatusChange: (id: number, status: ContactLead["status"]) => void;
  statusLoading: boolean;
}

function ViewLeadModal({ lead, onClose, onStatusChange, statusLoading }: ViewLeadModalProps) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-800 text-sm sm:text-base leading-tight">Support Ticket Details</h2>
              <span className="text-[10px] text-slate-400 font-semibold mt-0.5 block">ID: #{lead.id}</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-5 space-y-4 overflow-y-auto max-h-[70vh]">
          {/* Status Actions */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-slate-50 rounded-2xl border border-slate-100 gap-3">
            <div>
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Ticket Status</span>
              <div className="mt-1">
                <StatusBadge status={lead.status} />
              </div>
            </div>
            <div className="space-y-1 w-full sm:w-auto">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Update Status</label>
              <select
                value={lead.status}
                disabled={statusLoading}
                onChange={(e) => onStatusChange(lead.id, e.target.value as any)}
                className="w-full sm:w-auto bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:border-blue-500"
              >
                <option value="New">New</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          </div>

          {/* Sender Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-2.5">
              <User className="h-4.5 w-4.5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Full Name</span>
                <span className="text-xs font-bold text-slate-800">{lead.fullName}</span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Calendar className="h-4.5 w-4.5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Submitted At</span>
                <span className="text-xs font-semibold text-slate-700">
                  {new Date(lead.createdAt).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="h-4.5 w-4.5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</span>
                <a href={`mailto:${lead.email}`} className="text-xs font-bold text-blue-600 hover:underline">
                  {lead.email}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className="h-4.5 w-4.5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Phone Number</span>
                <a href={`tel:${lead.phoneNumber}`} className="text-xs font-bold text-slate-800">
                  {lead.phoneNumber}
                </a>
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Subject */}
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Subject</span>
            <span className="text-xs font-extrabold text-slate-800 block mt-0.5">{lead.subject}</span>
          </div>

          {/* Message body */}
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Message Body</span>
            <div className="mt-1 bg-slate-50 border border-slate-100 p-4 rounded-2xl text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">
              {lead.message}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-end">
          <button
            onClick={onClose}
            className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-extrabold text-xs px-5 py-2.5 rounded-xl cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────
export default function AdminLeads() {
  const [leads, setLeads] = useState<ContactLead[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Selection/Modal states
  const [selectedLead, setSelectedLead] = useState<ContactLead | null>(null);
  const [statusChangeLoading, setStatusChangeLoading] = useState(false);

  // Fetch leads from database
  const loadLeads = async () => {
    try {
      setLoading(true);
      const res = await contactService.getLeads({
        status: statusFilter,
        search: searchQuery,
      });
      if (res.success) {
        setLeads(res.data || []);
      }
    } catch (err) {
      console.error("Fetch support leads error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, [statusFilter, searchQuery]);

  // Handle status update
  const handleStatusUpdate = async (id: number, nextStatus: ContactLead["status"]) => {
    try {
      setStatusChangeLoading(true);
      const res = await contactService.updateLeadStatus(id, nextStatus);
      if (res.success) {
        // Update local state
        setLeads((prev) =>
          prev.map((lead) => (lead.id === id ? { ...lead, status: nextStatus } : lead))
        );
        if (selectedLead && selectedLead.id === id) {
          setSelectedLead((prev) => (prev ? { ...prev, status: nextStatus } : null));
        }
      }
    } catch (err: any) {
      console.error("Status update error:", err);
      alert(err.response?.data?.message || "Failed to update lead status.");
    } finally {
      setStatusChangeLoading(false);
    }
  };

  // Handle lead deletion
  const handleDeleteLead = async (id: number) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this lead? This operation cannot be undone.");
    if (!confirmDelete) return;

    try {
      const res = await contactService.deleteLead(id);
      if (res.success) {
        setLeads((prev) => prev.filter((l) => l.id !== id));
        if (selectedLead && selectedLead.id === id) {
          setSelectedLead(null);
        }
        alert("Support lead deleted successfully.");
      }
    } catch (err: any) {
      console.error("Delete lead error:", err);
      alert(err.response?.data?.message || "Failed to delete lead.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Detail Modal */}
      {selectedLead && (
        <ViewLeadModal
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
          onStatusChange={handleStatusUpdate}
          statusLoading={statusChangeLoading}
        />
      )}

      {/* Headings */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Support Leads</h1>
          <p className="text-slate-500 mt-1 text-sm font-medium">Manage visitor support tickets, update status, and track queries.</p>
        </div>
      </div>

      {/* Filters Card */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-50 transition-all w-full md:max-w-md">
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search leads by name, email, or subject..."
            className="bg-transparent text-xs focus:outline-none text-slate-700 w-full"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery("")} className="text-slate-400 hover:text-slate-600 font-bold text-xs cursor-pointer">
              Clear
            </button>
          )}
        </div>

        {/* Status Dropdown */}
        <div className="flex items-center gap-2.5 w-full md:w-auto shrink-0 justify-end">
          <SlidersHorizontal className="h-4 w-4 text-slate-400" />
          <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wide">Status Filter</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:border-blue-500"
          >
            <option value="All">All Leads</option>
            <option value="New">New</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      {/* Leads Table Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
        <div className="px-6 py-5 border-b border-slate-50 flex justify-between items-center bg-slate-50/20">
          <h2 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider flex items-center gap-2">
            <FileText className="h-4.5 w-4.5 text-blue-600" />
            <span>Support Requests List ({leads.length})</span>
          </h2>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-24 flex-grow">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600"></div>
          </div>
        ) : leads.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-slate-400 italic text-sm">No support ticket leads found matching your criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-extrabold uppercase tracking-wider">
                  <th className="px-6 py-4 font-extrabold">Name</th>
                  <th className="px-6 py-4 font-extrabold">Email & Phone</th>
                  <th className="px-6 py-4 font-extrabold">Subject & Message</th>
                  <th className="px-6 py-4 font-extrabold">Status</th>
                  <th className="px-6 py-4 font-extrabold">Date & Time</th>
                  <th className="px-6 py-4 font-extrabold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-semibold text-slate-600">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors">
                    {/* Name */}
                    <td className="px-6 py-4 font-extrabold text-slate-900 whitespace-nowrap">
                      {lead.fullName}
                    </td>

                    {/* Contact details */}
                    <td className="px-6 py-4 whitespace-nowrap space-y-1">
                      <div className="flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5 text-slate-400" />
                        <a href={`mailto:${lead.email}`} className="text-blue-600 hover:underline">
                          {lead.email}
                        </a>
                      </div>
                      <div className="flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        <a href={`tel:${lead.phoneNumber}`} className="text-slate-700">
                          {lead.phoneNumber}
                        </a>
                      </div>
                    </td>

                    {/* Subject & snippet */}
                    <td className="px-6 py-4 max-w-xs sm:max-w-sm lg:max-w-md">
                      <div className="font-extrabold text-slate-800 truncate">{lead.subject}</div>
                      <div className="text-slate-400 truncate mt-0.5 font-medium leading-relaxed">
                        {lead.message}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={lead.status} />
                    </td>

                    {/* Submitted At */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-slate-700">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        <span>
                          {new Date(lead.createdAt).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex items-center justify-center gap-2">
                        {/* View Button */}
                        <button
                          onClick={() => setSelectedLead(lead)}
                          title="View Details"
                          className="p-1.5 rounded-xl border border-slate-100 text-blue-600 hover:bg-blue-50/50 hover:border-blue-100 transition-colors cursor-pointer"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() => handleDeleteLead(lead.id)}
                          title="Delete Lead"
                          className="p-1.5 rounded-xl border border-slate-100 text-red-500 hover:bg-red-50/50 hover:border-red-100 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
