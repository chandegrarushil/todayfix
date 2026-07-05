"use client";

/**
 * Admin Business Management Component
 * Displays a table index of all listings, allowing filtering, status updates, and deletions.
 */

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Briefcase, Search, CheckCircle, XCircle, Trash2, ExternalLink, ShieldCheck } from "lucide-react";
import { businessService } from "../../../services/business";
import { Business } from "../../../types";

export default function AdminBusinesses() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBusinesses = async () => {
    try {
      setLoading(true);
      
      // Fetch all listings (passing empty filter matches all status types)
      const res = await businessService.getBusinesses({
        keyword: searchKeyword || undefined,
        status: statusFilter || undefined,
      });

      setBusinesses(res.data || []);
      setError("");
    } catch (err) {
      console.error("Fetch listings admin error:", err);
      setError("Failed to load business listings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBusinesses();
  }, [statusFilter]); // Reload immediately on status filter change

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadBusinesses();
  };

  const handleApproveStatus = async (id: number, status: "APPROVED" | "REJECTED") => {
    try {
      await businessService.approveBusiness(id, status);
      alert(`Business listing status changed to ${status}.`);
      loadBusinesses(); // reload
    } catch (err: any) {
      console.error("Approve status error:", err);
      alert(err.response?.data?.message || "Failed to update business status.");
    }
  };

  const handleDeleteListing = async (id: number) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this listing permanently?");
    if (!confirmDelete) return;

    try {
      await businessService.deleteBusiness(id);
      alert("Business listing deleted successfully.");
      loadBusinesses(); // reload
    } catch (err: any) {
      console.error("Delete listing error:", err);
      alert(err.response?.data?.message || "Failed to delete listing.");
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Headings */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-gray-100">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Manage Businesses</h1>
          <p className="text-gray-500 mt-1 text-sm">Approve, reject, search, or delete business listings.</p>
        </div>
      </div>

      {/* Filter and Search controls */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Keyword Search form */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full md:max-w-md bg-slate-50 border border-gray-100 rounded-xl px-3 py-1.5 focus-within:border-blue-500 focus-within:bg-white transition-colors">
          <Search className="h-5 w-5 text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Search by name, owner, or details..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            className="w-full bg-transparent text-sm focus:outline-none text-gray-700 py-1"
          />
          <button type="submit" className="bg-blue-600 text-white font-bold text-xs px-4 py-1.5 rounded-lg hover:bg-blue-700 cursor-pointer">
            Search
          </button>
        </form>

        {/* Status filters */}
        <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-gray-100 rounded-xl px-3 py-2 text-sm focus:outline-none text-gray-700 font-semibold cursor-pointer w-full md:w-auto"
          >
            <option value="">All Statuses</option>
            <option value="APPROVED">Approved</option>
            <option value="PENDING">Pending</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

      </div>

      {/* Listings Table Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-24">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600"></div>
          </div>
        ) : businesses.length === 0 ? (
          <div className="text-center py-16 text-gray-400 italic text-sm">No business listings found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-50">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Logo & Business</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Owner Details</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Location</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-50 text-sm">
                {businesses.map((biz) => {
                  const logo = biz.logoUrl || "/placeholder-logo.png";
                  const getImageUrl = (url: string) => {
                    if (url.startsWith("http://") || url.startsWith("https://")) return url;
                    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
                    return `${backendUrl}${url}`;
                  };

                  return (
                    <tr key={biz.id} className="hover:bg-slate-50/40 transition-colors">
                      {/* Name & category info */}
                      <td className="px-6 py-4 whitespace-nowrap flex items-center gap-3">
                        <img
                          src={getImageUrl(biz.logoUrl || "")}
                          alt={biz.name}
                          className="h-10 w-10 object-cover rounded-xl border border-gray-100 shadow-sm shrink-0"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1560179707-f14e90ef3623?q=80&w=200&auto=format&fit=crop";
                          }}
                        />
                        <div>
                          <div className="font-extrabold text-gray-900 leading-snug">{biz.name}</div>
                          <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">{biz.category?.name}</div>
                        </div>
                      </td>

                      {/* Owner details */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-bold text-gray-800">{biz.ownerName}</div>
                        <div className="text-xs text-gray-500">{biz.phone}</div>
                        <div className="text-xs text-gray-400">{biz.email}</div>
                      </td>

                      {/* City/Area info */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-gray-700 font-medium">{biz.city?.name}</div>
                        <div className="text-xs text-gray-500">{biz.area?.name || "Local area"}</div>
                      </td>

                      {/* Status badges */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                            biz.status === "APPROVED"
                              ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                              : biz.status === "PENDING"
                              ? "bg-amber-50 text-amber-600 border-amber-100"
                              : "bg-red-50 text-red-600 border-red-100"
                          }`}
                        >
                          {biz.status}
                        </span>
                      </td>

                      {/* Action buttons */}
                      <td className="px-6 py-4 whitespace-nowrap text-right text-xs font-semibold space-x-2">
                        {biz.status === "PENDING" && (
                          <>
                            <button
                              onClick={() => handleApproveStatus(biz.id, "APPROVED")}
                              className="bg-emerald-50 text-emerald-600 hover:bg-emerald-100 px-2.5 py-1.5 rounded-xl border border-emerald-100 transition-colors cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleApproveStatus(biz.id, "REJECTED")}
                              className="bg-red-50 text-red-600 hover:bg-red-100 px-2.5 py-1.5 rounded-xl border border-red-100 transition-colors cursor-pointer"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {biz.status === "APPROVED" && (
                          <Link
                            href={`/business/${biz.id}`}
                            className="bg-blue-50 text-blue-600 hover:bg-blue-100 px-2.5 py-1.5 rounded-xl border border-blue-100 inline-flex items-center gap-1 transition-colors"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>View</span>
                          </Link>
                        )}
                        <button
                          onClick={() => handleDeleteListing(biz.id)}
                          className="border border-red-100 text-red-500 hover:bg-red-50 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
