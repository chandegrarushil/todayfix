"use client";

/**
 * Enquiry Modal Component
 * Displays a popup overlay form for submitting customer leads directly to a business listing.
 */

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Mail, Phone, User, CheckCircle } from "lucide-react";
import { enquiryService } from "../services/enquiry";
import { Business } from "../types";

interface EnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  business: Business;
}

export default function EnquiryModal({ isOpen, onClose, business }: EnquiryModalProps) {
  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState(`Hi ${business.ownerName || "there"}, I am interested in your services and would like to receive a callback to discuss further.`);

  // Status states
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  // Prefill user details if logged in
  useEffect(() => {
    if (isOpen) {
      const storedUser = localStorage.getItem("todayfix_user");
      if (storedUser) {
        const user = JSON.parse(storedUser);
        setName(user.name || "");
        setEmail(user.email || "");
        setPhone(user.phone || "");
      }
      setSuccess(false);
      setError("");
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone || !message) {
      setError("Please fill in all details to send an enquiry.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      
      await enquiryService.createEnquiry({
        name,
        email,
        phone,
        message,
        businessId: business.id,
      });

      setSuccess(true);
      // Reset form fields
      setName("");
      setEmail("");
      setPhone("");
    } catch (err: any) {
      console.error("Enquiry submit error:", err);
      setError(err.response?.data?.message || "Failed to submit enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          
          {/* Backdrop Blur overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          ></motion.div>

          {/* Modal Content Card */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            transition={{ type: "spring", duration: 0.4 }}
            className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden z-10 border border-gray-100"
          >
            
            {/* Header Block */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 flex justify-between items-center text-white">
              <div>
                <h3 className="font-extrabold text-lg tracking-tight">Send Enquiry</h3>
                <p className="text-xs text-blue-100 truncate max-w-[320px]">To: {business.name}</p>
              </div>
              <button
                onClick={onClose}
                className="text-white hover:text-blue-100 focus:outline-none cursor-pointer"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              {success ? (
                <div className="text-center py-8 space-y-4">
                  <div className="flex justify-center">
                    <CheckCircle className="h-14 w-14 text-emerald-500 animate-bounce" />
                  </div>
                  <h4 className="text-lg font-bold text-gray-900">Enquiry Sent Successfully!</h4>
                  <p className="text-sm text-gray-500 max-w-sm mx-auto leading-relaxed">
                    Your enquiry details have been forwarded to <strong className="text-gray-800">{business.ownerName}</strong>. They will contact you shortly on your provided details.
                  </p>
                  <button
                    onClick={onClose}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl transition-colors mt-4 cursor-pointer"
                  >
                    Close Window
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  
                  {error && (
                    <div className="bg-red-50 text-red-800 px-4 py-2.5 rounded-xl border border-red-100 text-xs font-semibold">
                      {error}
                    </div>
                  )}

                  {/* Customer Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Your Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3 h-4.5 w-4.5 text-gray-400" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full bg-slate-50 border border-gray-100 rounded-xl pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                      />
                    </div>
                  </div>

                  {/* Customer Email & Phone row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Customer Email */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Your Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-3 h-4.5 w-4.5 text-gray-400" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="john@example.com"
                          className="w-full bg-slate-50 border border-gray-100 rounded-xl pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                        />
                      </div>
                    </div>

                    {/* Customer Phone */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Phone Number</label>
                      <div className="relative">
                        <Phone className="absolute left-3.5 top-3 h-4.5 w-4.5 text-gray-400" />
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="9876543210"
                          className="w-full bg-slate-50 border border-gray-100 rounded-xl pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Message Input */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Enquiry Message</label>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your requirement details..."
                      className="w-full bg-slate-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors resize-none"
                    ></textarea>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer text-center"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {submitting ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          <span>Submit Enquiry</span>
                        </>
                      )}
                    </button>
                  </div>

                </form>
              )}
            </div>
          </motion.div>

        </div>
      )}
    </AnimatePresence>
  );
}
