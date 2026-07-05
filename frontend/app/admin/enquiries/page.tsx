"use client";

/**
 * Admin Enquiries Management Component
 * Indexes customer enquiries, allowing administrators to view details and delete records.
 */

import React, { useEffect, useState } from "react";
import { FileText, Calendar, Trash2 } from "lucide-react";
import { enquiryService } from "../../../services/enquiry";
import { Enquiry } from "../../../types";

export default function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);

  const loadEnquiries = async () => {
    try {
      setLoading(true);
      const res = await enquiryService.getEnquiries();
      setEnquiries(res.data || []);
    } catch (err) {
      console.error("Fetch enquiries admin error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  const handleDeleteEnquiry = async (id: number) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this enquiry? This cannot be undone.");
    if (!confirmDelete) return;

    try {
      await enquiryService.deleteEnquiry(id);
      alert("Enquiry deleted successfully.");
      loadEnquiries(); // reload
    } catch (err: any) {
      console.error("Delete enquiry error:", err);
      alert(err.response?.data?.message || "Failed to delete enquiry.");
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Headings */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Manage Enquiries</h1>
        <p className="text-gray-500 mt-1 text-sm">View business lead enquiries sent by visitors and delete entries.</p>
      </div>

      {/* Enquiries Grid List */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden p-6 sm:p-8 space-y-6">
        <h2 className="font-extrabold text-gray-900 text-sm tracking-wide uppercase flex items-center gap-1.5 pb-3 border-b border-gray-50">
          <FileText className="h-4.5 w-4.5 text-blue-600" />
          <span>Customer Enquiries Inbox ({enquiries.length})</span>
        </h2>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
          </div>
        ) : enquiries.length === 0 ? (
          <p className="text-gray-400 italic text-sm text-center py-10">No customer enquiries received yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {enquiries.map((enq) => (
              <div
                key={enq.id}
                className="border border-gray-100 rounded-2xl p-5 hover:shadow-md transition-smooth space-y-4 bg-slate-50/40 relative flex flex-col justify-between"
              >
                
                {/* Header detail */}
                <div className="space-y-2">
                  <div className="flex justify-between items-start gap-4">
                    <h3 className="font-extrabold text-gray-900 text-sm">{enq.name}</h3>
                    <span className="text-[10px] text-gray-400 font-semibold flex items-center gap-1 shrink-0">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{new Date(enq.createdAt).toLocaleDateString()}</span>
                    </span>
                  </div>

                  <div className="text-xs text-gray-500 space-y-0.5">
                    <div>Email: <strong className="text-gray-700">{enq.email}</strong></div>
                    <div>Phone: <strong className="text-gray-700">{enq.phone}</strong></div>
                    <div className="pt-1.5">
                      To Business:{" "}
                      <span className="inline-block bg-blue-50 text-blue-600 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                        {enq.business?.name}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Message body */}
                <div className="bg-white border border-gray-50 p-3 rounded-xl text-xs text-gray-600 leading-relaxed italic">
                  "{enq.message}"
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-gray-100 flex justify-end">
                  <button
                    onClick={() => handleDeleteEnquiry(enq.id)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-xl border border-red-50 transition-colors text-xs font-semibold cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5 inline mr-1" />
                    <span>Delete Enquiry</span>
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
