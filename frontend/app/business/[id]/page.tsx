"use client";

/**
 * Business Details Page Component
 * Loads business metadata, maps gallery, processes lead enquiries, and submits ratings.
 */

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Star,
  MapPin,
  Mail,
  Phone,
  User,
  Image as ImageIcon,
  MessageSquare,
  ShieldCheck,
  Send,
  Calendar,
  Sparkles
} from "lucide-react";

import { businessService } from "../../../services/business";
import { reviewService } from "../../../services/review";
import { Business, Review } from "../../../types";
import { FALLBACK_IMAGES } from "../../../constants";
import EnquiryModal from "../../../components/EnquiryModal";

export default function BusinessDetails() {
  const router = useRouter();
  const params = useParams();
  const businessId = Number(params.id);

  // API states
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Review form states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [reviewError, setReviewError] = useState("");

  // Enquiry modal state
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ id: number; role: string } | null>(null);

  // Fetch business and login state on load
  const loadBusinessDetails = async () => {
    try {
      setLoading(true);
      const res = await businessService.getBusinessById(businessId);
      setBusiness(res.data);
      setError("");

      // Read current user session
      const storedUser = localStorage.getItem("todayfix_user");
      if (storedUser) {
        setCurrentUser(JSON.parse(storedUser));
      }
    } catch (err: any) {
      console.error("Fetch business detail error:", err);
      setError(err.response?.data?.message || "Failed to load business details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (businessId) {
      loadBusinessDetails();
    }
  }, [businessId]);

  // Handle Review submission
  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment || !rating) {
      setReviewError("Please select a star rating and write a comment.");
      return;
    }

    try {
      setReviewSubmitting(true);
      setReviewError("");
      setReviewSuccess("");

      await reviewService.createReview({
        rating,
        comment,
        businessId,
      });

      setReviewSuccess("Review posted successfully!");
      setComment("");
      setRating(5);
      
      // Reload listing details to fetch new reviews
      const updated = await businessService.getBusinessById(businessId);
      setBusiness(updated.data);
    } catch (err: any) {
      console.error("Review post error:", err);
      setReviewError(err.response?.data?.message || "Failed to post review. You may have already reviewed this business.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  // Helper: Format local upload server address
  const getImageUrl = (url: string) => {
    if (!url) return FALLBACK_IMAGES.BUSINESS;
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
    return `${backendUrl}${url}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-40">
        <div className="animate-spin rounded-full h-12 w-10 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !business) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="text-red-500 font-bold text-lg">{error || "Business listing not found."}</div>
        <button
          onClick={() => router.push("/business")}
          className="bg-blue-600 text-white font-bold px-6 py-2.5 rounded-xl text-sm hover:bg-blue-700 transition-colors cursor-pointer"
        >
          Back to Listings
        </button>
      </div>
    );
  }

  // Parse Gallery array string
  let galleryImages: string[] = [];
  try {
    if (business.gallery) {
      galleryImages = JSON.parse(business.gallery);
    }
  } catch (err) {
    console.error("Gallery JSON parse error:", err);
  }

  // Aggregate ratings
  const reviewCount = business.reviews?.length || 0;
  const averageRating = reviewCount > 0
    ? (business.reviews!.reduce((acc, rev) => acc + rev.rating, 0) / reviewCount).toFixed(1)
    : "N/A";

  const isOwner = currentUser?.id === business.userId;

  return (
    <div className="pb-16 bg-slate-50">
      
      {/* 1. Details Banner Block */}
      <section className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-800 text-white py-12 md:py-16 px-4 relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10">
          <div className="absolute -top-10 -left-10 h-64 w-64 rounded-full bg-white blur-3xl"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto flex flex-col md:flex-row items-center md:items-start gap-6">
          
          {/* Logo element */}
          <div className="h-24 w-24 rounded-2xl bg-white p-2 border-2 border-white/20 shadow-xl overflow-hidden shrink-0">
            <img
              src={getImageUrl(business.logoUrl || "")}
              alt={business.name}
              className="h-full w-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGES.LOGO;
              }}
            />
          </div>

          {/* Business name and metadata */}
          <div className="flex-grow text-center md:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              <span className="bg-blue-500/30 backdrop-blur-md text-white text-xs font-semibold px-3 py-1 rounded-full border border-white/10">
                {business.category?.name || "Services"}
              </span>
              <span className="bg-emerald-500/20 backdrop-blur-md text-emerald-300 text-[10px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full border border-emerald-500/20 flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Verified</span>
              </span>
            </div>
            
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">{business.name}</h1>
            <p className="text-sm font-medium text-blue-100">Owned by: {business.ownerName}</p>

            <div className="flex items-center justify-center md:justify-start gap-2 text-sm text-blue-100">
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="h-4 w-4 fill-amber-400" />
                <span className="font-bold text-white text-sm">{averageRating}</span>
              </div>
              <span className="text-white/40">|</span>
              <span>{reviewCount} Star Ratings</span>
              <span className="text-white/40">|</span>
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4 shrink-0" />
                <span>{business.area?.name ? `${business.area.name}, ` : ""}{business.city?.name}</span>
              </div>
            </div>
          </div>

          {/* Action Call for Enquiry */}
          <div className="shrink-0 pt-4 md:pt-0">
            <button
              onClick={() => setIsEnquiryOpen(true)}
              className="bg-white hover:bg-slate-100 text-blue-600 font-extrabold px-8 py-3.5 rounded-xl shadow-lg transition-smooth cursor-pointer"
            >
              Send Enquiry Callback
            </button>
          </div>

        </div>
      </section>

      {/* 2. Main content view grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Grid: Desc, Gallery, Reviews (Col span 2) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Description Card */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 shadow-sm space-y-4">
              <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2 border-b border-gray-50 pb-3">
                <Sparkles className="h-5 w-5 text-blue-500" />
                <span>About Business</span>
              </h2>
              <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                {business.description}
              </p>
            </div>

            {/* Gallery Images Card */}
            {galleryImages.length > 0 && (
              <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2 border-b border-gray-50 pb-3">
                  <ImageIcon className="h-5 w-5 text-blue-500" />
                  <span>Work Gallery ({galleryImages.length} Photos)</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {galleryImages.map((imgUrl, index) => (
                    <div key={index} className="h-48 rounded-xl overflow-hidden bg-gray-100 border border-gray-100 group shadow-sm hover:shadow-md transition-shadow">
                      <img
                        src={getImageUrl(imgUrl)}
                        alt={`work-gallery-${index}`}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGES.BUSINESS;
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews Section Card */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6">
              <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2 border-b border-gray-50 pb-3">
                <MessageSquare className="h-5 w-5 text-blue-500" />
                <span>Customer Reviews ({reviewCount})</span>
              </h2>

              {/* Review Input Form Panel */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                <h3 className="font-bold text-gray-800 text-sm mb-3">Write a Customer Review</h3>
                
                {currentUser ? (
                  isOwner ? (
                    <p className="text-xs text-amber-800 bg-amber-50 px-3 py-2 rounded-lg font-medium border border-amber-100">
                      You are the registered owner of this listing. You cannot review your own business.
                    </p>
                  ) : (
                    <form onSubmit={handleReviewSubmit} className="space-y-4">
                      {reviewSuccess && (
                        <div className="bg-emerald-50 text-emerald-800 px-4 py-2 rounded-xl text-xs font-semibold border border-emerald-100">
                          {reviewSuccess}
                        </div>
                      )}
                      {reviewError && (
                        <div className="bg-red-50 text-red-800 px-4 py-2 rounded-xl text-xs font-semibold border border-red-100">
                          {reviewError}
                        </div>
                      )}

                      {/* Star select icons row */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Your Rating:</span>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setRating(star)}
                              className="focus:outline-none cursor-pointer"
                            >
                              <Star
                                className={`h-6 w-6 ${
                                  star <= rating
                                    ? "fill-amber-400 stroke-amber-400 scale-105"
                                    : "stroke-gray-300"
                                } transition-smooth`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Comment textarea */}
                      <textarea
                        required
                        rows={3}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Share details of your experience with this professional..."
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-blue-500 transition-colors resize-none"
                      ></textarea>

                      <button
                        type="submit"
                        disabled={reviewSubmitting}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-6 py-2 rounded-xl flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        {reviewSubmitting ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                        ) : (
                          <>
                            <Send className="h-4 w-4" />
                            <span>Post Review</span>
                          </>
                        )}
                      </button>
                    </form>
                  )
                ) : (
                  <p className="text-xs text-gray-500 font-semibold">
                    Please{" "}
                    <Link href="/login" className="text-blue-600 hover:underline">
                      login
                    </Link>{" "}
                    to leave a star rating and comment feedback for this service provider.
                  </p>
                )}
              </div>

              {/* Reviews Feed list */}
              {reviewCount === 0 ? (
                <p className="text-gray-400 text-sm italic text-center py-6">
                  No reviews posted yet. Be the first to share your feedback!
                </p>
              ) : (
                <div className="space-y-4">
                  {business.reviews?.map((rev: Review) => (
                    <div key={rev.id} className="border-b border-gray-50 pb-5 last:border-0 last:pb-0">
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-bold text-xs">
                            {rev.user?.name ? rev.user.name[0].toUpperCase() : "U"}
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-800 text-sm">{rev.user?.name || "Customer User"}</h4>
                            <span className="text-[10px] text-gray-400 flex items-center gap-1 font-semibold">
                              <Calendar className="h-3 w-3" />
                              <span>{new Date(rev.createdAt).toLocaleDateString()}</span>
                            </span>
                          </div>
                        </div>

                        {/* Stars output */}
                        <div className="flex gap-0.5 text-amber-400">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3.5 w-3.5 ${
                                i < rev.rating ? "fill-amber-400" : "stroke-gray-200 fill-none"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="mt-3 text-sm text-gray-600 leading-relaxed font-medium pl-12 bg-white">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Right Grid Sidebar: Contact details sticky panel */}
          <div className="space-y-6">
            
            {/* Contact details Card */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6 sticky top-24">
              <h2 className="text-lg font-bold text-gray-900 border-b border-gray-50 pb-3 flex items-center gap-2">
                <User className="h-5 w-5 text-blue-500 shrink-0" />
                <span>Contact Details</span>
              </h2>

              <div className="space-y-4">
                {/* Office address */}
                <div className="flex items-start gap-3 text-sm">
                  <MapPin className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-extrabold text-gray-800 text-xs uppercase tracking-wide">Business Address</h4>
                    <p className="text-gray-600 text-sm mt-0.5 leading-relaxed">{business.address}</p>
                    <p className="text-xs text-gray-400 font-bold mt-1 uppercase">
                      {business.area?.name}, {business.city?.name}
                    </p>
                  </div>
                </div>

                {/* Direct Telephone */}
                <div className="flex items-start gap-3 text-sm">
                  <Phone className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-extrabold text-gray-800 text-xs uppercase tracking-wide">Phone Number</h4>
                    <p className="text-gray-600 text-sm mt-0.5 font-bold tracking-wide">{business.phone}</p>
                  </div>
                </div>

                {/* Email inbox */}
                <div className="flex items-start gap-3 text-sm">
                  <Mail className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-extrabold text-gray-800 text-xs uppercase tracking-wide">Email Address</h4>
                    <a href={`mailto:${business.email}`} className="text-blue-600 hover:underline text-sm mt-0.5 block truncate max-w-[200px]">
                      {business.email}
                    </a>
                  </div>
                </div>
              </div>

              {/* Action call buttons */}
              <div className="pt-2 border-t border-gray-50 space-y-3">
                <button
                  onClick={() => setIsEnquiryOpen(true)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3.5 rounded-xl flex items-center justify-center gap-1.5 transition-smooth shadow-md shadow-blue-100 cursor-pointer"
                >
                  <Mail className="h-4.5 w-4.5" />
                  <span>Request Callback</span>
                </button>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 3. Enquiry modal triggers */}
      <EnquiryModal
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
        business={business}
      />
      
    </div>
  );
}
