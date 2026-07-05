"use client";

/**
 * Admin Reviews Management Component
 * Indexes client ratings and comments, allowing administrators to view and delete listings feedback.
 */

import React, { useEffect, useState } from "react";
import { MessageSquare, Star, Calendar, Trash2 } from "lucide-react";
import { reviewService } from "../../../services/review";
import { Review } from "../../../types";

export default function AdminReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const loadReviews = async () => {
    try {
      setLoading(true);
      const res = await reviewService.getReviews();
      setReviews(res.data || []);
    } catch (err) {
      console.error("Fetch reviews admin error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleDeleteReview = async (id: number) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this review permanently?");
    if (!confirmDelete) return;

    try {
      await reviewService.deleteReview(id);
      alert("Review deleted successfully.");
      loadReviews(); // reload
    } catch (err: any) {
      console.error("Delete review error:", err);
      alert(err.response?.data?.message || "Failed to delete review.");
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Headings */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Manage Reviews</h1>
        <p className="text-gray-500 mt-1 text-sm">Moderate ratings and comments left by consumers on business listings.</p>
      </div>

      {/* Reviews List Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden p-6 sm:p-8 space-y-6">
        <h2 className="font-extrabold text-gray-900 text-sm tracking-wide uppercase flex items-center gap-1.5 pb-3 border-b border-gray-50">
          <MessageSquare className="h-4.5 w-4.5 text-blue-600" />
          <span>Active Reviews Feed ({reviews.length})</span>
        </h2>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
          </div>
        ) : reviews.length === 0 ? (
          <p className="text-gray-400 italic text-sm text-center py-10">No reviews submitted yet.</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {reviews.map((rev) => (
              <div key={rev.id} className="py-5 flex flex-col sm:flex-row justify-between items-start gap-4 first:pt-0 last:pb-0">
                
                {/* Details body */}
                <div className="space-y-2 flex-grow">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-extrabold text-gray-800 text-sm">{rev.user?.name || "Customer"}</h3>
                    <span className="text-gray-400 text-xs">•</span>
                    <span className="text-[10px] text-gray-400 font-semibold flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{new Date(rev.createdAt).toLocaleDateString()}</span>
                    </span>
                  </div>

                  <div className="text-xs text-gray-500">
                    On Listing:{" "}
                    <span className="font-bold text-blue-600">
                      {rev.business?.name}
                    </span>
                  </div>

                  {/* Stars display */}
                  <div className="flex gap-0.5 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < rev.rating ? "fill-amber-400" : "stroke-gray-200 fill-none"
                        }`}
                      />
                    ))}
                  </div>

                  {/* Comment text */}
                  <p className="text-xs text-gray-600 leading-relaxed italic bg-slate-50 p-2.5 rounded-xl border border-slate-100 max-w-2xl font-medium">
                    "{rev.comment}"
                  </p>
                </div>

                {/* Actions */}
                <div className="shrink-0 pt-2 sm:pt-0">
                  <button
                    onClick={() => handleDeleteReview(rev.id)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-xl border border-red-50 transition-colors text-xs font-semibold cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5 inline mr-1" />
                    <span>Delete Review</span>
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
