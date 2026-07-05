"use client";

/**
 * Premium Contact Us Page Component
 * Renders support form with validations, FAQs accordions, and coordinates locator maps.
 */

import React, { useEffect, useState } from "react";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  HelpCircle,
  CheckCircle2,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Compass
} from "lucide-react";
import { contactService } from "../../services/contact";

export default function ContactPage() {
  // Input fields state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  // Status states
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  // FAQ collapse/expand toggles state
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Prefill details if user is logged in
  useEffect(() => {
    const stored = localStorage.getItem("todayfix_user");
    if (stored) {
      const user = JSON.parse(stored);
      setName(user.name);
      setEmail(user.email);
      setPhone(user.phone);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || !subject.trim() || !message.trim()) {
      setError("Please fill in all form details.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    const phoneRegex = /^[0-9+\-\s()]{7,15}$/;
    if (!phoneRegex.test(phone.trim())) {
      setError("Please enter a valid phone number.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess(false);

      await contactService.submitContactForm({
        fullName: name,
        email,
        phoneNumber: phone,
        subject,
        message,
      });

      setSuccess(true);
      setSubject("");
      setMessage("");
    } catch (err: any) {
      console.error("Submit contact form error:", err);
      setError(err.response?.data?.message || "Failed to submit message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleFaq = (idx: number) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  const faqs = [
    {
      q: "How do I list my business on TodayFix.in?",
      a: "Click on 'List Your Business' on the top navbar, fill in details like category, city, area, address, and upload your logo. Once submitted, admins will review and approve your listing shortly."
    },
    {
      q: "Are customer lead callbacks free?",
      a: "Yes! TodayFix.in is a commission-free local marketplace directory. Customer callbacks and leads submitted via our enquiry modals are routed directly to vendors without fees."
    },
    {
      q: "How long does the approval process take?",
      a: "Admin moderation usually reviews and approves new listings within 12 to 24 hours. You can view the approval status directly inside your User Profile Dashboard."
    },
    {
      q: "How can I upgrade my business to a Premium Verified Partner?",
      a: "Check out the pricing comparison details on our 'Premium' page and select an upgrade plan. This activates the verified golden partner badge and boosts search result rank weighting."
    }
  ];

  return (
    <div className="pb-20 space-y-16 bg-slate-50">
      
      {/* 1. Hero Block */}
      <section className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-800 text-white py-16 md:py-20 px-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10">
          <div className="absolute top-10 right-10 h-80 w-80 rounded-full bg-white blur-3xl"></div>
        </div>

        <div className="relative z-10 max-w-3xl mx-auto space-y-4">
          <span className="bg-blue-500/30 backdrop-blur-md text-white text-xs font-semibold px-3.5 py-1.5 rounded-full border border-white/10 tracking-wider uppercase">
            Contact Support
          </span>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight">
            Get in Touch
          </h1>
          <p className="text-sm sm:text-base text-blue-100 max-w-2xl mx-auto leading-relaxed">
            Need support with listing registrations or portal features? We are available to assist you 24/7.
          </p>
        </div>
      </section>

      {/* 2. Contact Split View Grid (Info Cards & Form) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Column 1: Info Cards list */}
          <div className="space-y-6">
            
            {/* Email Card */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-start gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl shrink-0">
                <Mail className="h-5 w-5" />
              </div>
              <div className="text-sm">
                <h4 className="font-extrabold text-gray-800 uppercase tracking-wider text-xs">Email Support</h4>
                <a href="mailto:support@todayfix.in" className="text-blue-600 hover:underline font-bold mt-1 block">
                  support@todayfix.in
                </a>
                <span className="text-[10px] text-gray-400 font-semibold uppercase mt-0.5 block">Response within 24h</span>
              </div>
            </div>

            {/* Phone Card */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-start gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl shrink-0">
                <Phone className="h-5 w-5" />
              </div>
              <div className="text-sm">
                <h4 className="font-extrabold text-gray-800 uppercase tracking-wider text-xs">Phone Callbacks</h4>
                <p className="text-gray-500 mt-1 font-bold tracking-wide">+91 1800 233 4566 (Toll-Free)</p>
                <span className="text-[10px] text-gray-400 font-semibold uppercase mt-0.5 block">Mon-Sat: 9am-6pm</span>
              </div>
            </div>

            {/* Address Card */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-start gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl shrink-0">
                <MapPin className="h-5 w-5" />
              </div>
              <div className="text-sm">
                <h4 className="font-extrabold text-gray-800 uppercase tracking-wider text-xs">Office Address</h4>
                <p className="text-gray-500 mt-1 leading-relaxed">
                  Level 4, Dynasty Business Hub, Link Road, Andheri East, Mumbai, MH - 400069
                </p>
              </div>
            </div>

            {/* Working Hours Card */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-start gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl shrink-0">
                <Clock className="h-5 w-5" />
              </div>
              <div className="text-sm">
                <h4 className="font-extrabold text-gray-800 uppercase tracking-wider text-xs">Working Hours</h4>
                <p className="text-gray-500 mt-1 font-semibold leading-relaxed">
                  Monday to Saturday: 9:00 AM - 6:00 PM
                  <br />
                  Sundays: Closed
                </p>
              </div>
            </div>

          </div>

          {/* Column 2: Form Panel (Col Span 2) */}
          <div className="lg:col-span-2 bg-white p-6 sm:p-10 rounded-2xl border border-gray-100 shadow-sm space-y-6">
            <h3 className="font-extrabold text-gray-900 text-lg border-b border-gray-50 pb-3">
              Submit a Support Ticket
            </h3>

            {success && (
              <div className="bg-emerald-50 text-emerald-800 px-4 py-3.5 rounded-xl border border-emerald-100 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                <span>Thank you! Your ticket has been submitted. Our team will contact you shortly.</span>
              </div>
            )}

            {error && (
              <div className="bg-red-50 text-red-800 px-4 py-3.5 rounded-xl border border-red-100 text-xs font-semibold flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-red-500 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Row 1: Name and Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Verma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-100 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. rahul@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-100 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              {/* Row 2: Phone and Subject */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Phone Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-100 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Subject</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Need assistance with listing registration"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-100 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              {/* Message */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Detailed Message</label>
                <textarea
                  required
                  rows={5}
                  placeholder="Detail your request, question, or bug reports here..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-100 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-500 focus:bg-white transition-colors resize-none"
                ></textarea>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 mt-4 cursor-pointer shadow-sm shadow-blue-100"
              >
                {submitting ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </form>
          </div>

        </div>
      </section>

      {/* 3. Google Map Placeholder Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
          <h3 className="font-extrabold text-gray-800 text-sm tracking-wide uppercase border-b border-gray-50 pb-3 flex items-center gap-2">
            <Compass className="h-4.5 w-4.5 text-blue-600" />
            <span>Map Locator Office Location</span>
          </h3>
          <div className="bg-slate-100 border border-slate-200 h-80 rounded-2xl overflow-hidden relative flex items-center justify-center">
            {/* Styled visual placeholder representing a map */}
            <div className="absolute inset-0 bg-slate-100 opacity-20 pointer-events-none" style={{ backgroundImage: "radial-gradient(#3b82f6 0.8px, transparent 0.8px), radial-gradient(#3b82f6 0.8px, #f8fafc 0.8px)", backgroundSize: "16px 16px", backgroundPosition: "0 0, 8px 8px" }}></div>
            
            <div className="relative z-10 text-center space-y-4 max-w-sm px-6 bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
              <MapPin className="h-10 w-10 text-blue-600 mx-auto animate-bounce" />
              <div>
                <h4 className="font-extrabold text-gray-800 text-sm">TodayFix Head Office</h4>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Level 4, Dynasty Business Hub, Link Road, Andheri East, Mumbai
                </p>
              </div>
              <button
                onClick={() => alert("Redirecting to external Google Maps navigation coordinates.")}
                className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[10px] uppercase tracking-wider px-5 py-2.5 rounded-xl transition-colors cursor-pointer w-full"
              >
                Open Google Maps Navigation
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Frequently Asked Questions accordion */}
      <section className="max-w-4xl mx-auto px-4 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">Frequently Asked Questions</h2>
          <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">
            Find answers to commonly asked listing inquiries
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div key={index} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                <button
                  type="button"
                  onClick={() => toggleFaq(index)}
                  className="w-full px-6 py-4 text-left flex justify-between items-center font-extrabold text-gray-800 text-sm sm:text-base hover:bg-slate-50/55 transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="h-5 w-5 text-blue-600 shrink-0" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-xs text-gray-500 leading-relaxed font-semibold border-t border-gray-50/50">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Social Media Icons footer section */}
      <section className="text-center max-w-sm mx-auto space-y-4">
        <h4 className="font-extrabold text-gray-400 text-[10px] tracking-widest uppercase">Follow us on Social Media</h4>
        <div className="flex justify-center gap-4">
          <a href="#" className="p-3 bg-white hover:bg-blue-50 text-gray-400 hover:text-blue-500 rounded-xl border border-gray-100 shadow-sm transition-colors cursor-pointer" title="Twitter / X">
            <svg className="h-4.5 w-4.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
            </svg>
          </a>
          <a href="#" className="p-3 bg-white hover:bg-blue-50 text-gray-400 hover:text-blue-500 rounded-xl border border-gray-100 shadow-sm transition-colors cursor-pointer" title="Facebook">
            <svg className="h-4.5 w-4.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.8z"/>
            </svg>
          </a>
          <a href="#" className="p-3 bg-white hover:bg-blue-50 text-gray-400 hover:text-blue-500 rounded-xl border border-gray-100 shadow-sm transition-colors cursor-pointer" title="LinkedIn">
            <svg className="h-4.5 w-4.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
            </svg>
          </a>
          <a href="#" className="p-3 bg-white hover:bg-blue-50 text-gray-400 hover:text-blue-500 rounded-xl border border-gray-100 shadow-sm transition-colors cursor-pointer" title="Instagram">
            <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
            </svg>
          </a>
        </div>
      </section>

    </div>
  );
}
