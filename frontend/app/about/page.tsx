"use client";

/**
 * Premium About Us Page Component
 * Showcases core mission, vision, values, platform statistics, workflow steps, and CTA banners.
 */

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Compass,
  Eye,
  Award,
  ShieldCheck,
  Activity,
  Heart,
  Store,
  Users,
  MapPin,
  Flame,
  Search,
  CheckCircle,
  PhoneCall,
  UserCheck
} from "lucide-react";

export default function AboutPage() {
  // Statistics items
  const stats = [
    { label: "Businesses Listed", value: "10,000+", icon: <Store className="h-5 w-5 text-blue-600" /> },
    { label: "Happy Customers", value: "50,000+", icon: <Users className="h-5 w-5 text-blue-600" /> },
    { label: "Cities Covered", value: "100+", icon: <MapPin className="h-5 w-5 text-blue-600" /> },
    { label: "Daily Visitors", value: "25,000+", icon: <Activity className="h-5 w-5 text-blue-600" /> }
  ];

  // Core values items
  const values = [
    {
      title: "Trust",
      description: "We manually verify listing submissions to establish reliable connection loops for consumers.",
      icon: <ShieldCheck className="h-6 w-6 text-blue-600" />
    },
    {
      title: "Quality",
      description: "We monitor reviews and ratings to promote top-performing professionals and local stores.",
      icon: <Award className="h-6 w-6 text-blue-600" />
    },
    {
      title: "Transparency",
      description: "Free and clear contact info details without middleman markup or hidden transaction fees.",
      icon: <Eye className="h-6 w-6 text-blue-600" />
    },
    {
      title: "Customer First",
      description: "Our support routing and callbacks ensure customer inquiries are answered in real-time.",
      icon: <Heart className="h-6 w-6 text-blue-600" />
    }
  ];

  // Workflow steps
  const steps = [
    {
      step: "01",
      title: "Search Services",
      description: "Enter your category, city, or area to discover verified businesses near you.",
      icon: <Search className="h-5 w-5 text-white" />
    },
    {
      step: "02",
      title: "Compare Profiles",
      description: "Review ratings, reviews, descriptions, and work galleries to select the best match.",
      icon: <CheckCircle className="h-5 w-5 text-white" />
    },
    {
      step: "03",
      title: "Connect Instantly",
      description: "Submit a callback enquiry lead directly to the business for free.",
      icon: <PhoneCall className="h-5 w-5 text-white" />
    },
    {
      step: "04",
      title: "Rate & Review",
      description: "Share your transaction feedback to maintain marketplace service quality.",
      icon: <UserCheck className="h-5 w-5 text-white" />
    }
  ];

  return (
    <div className="pb-20 space-y-20 bg-slate-50">
      
      {/* 1. Hero Block */}
      <section className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-800 text-white py-20 md:py-24 px-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10">
          <div className="absolute top-10 right-10 h-96 w-96 rounded-full bg-white blur-3xl"></div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto space-y-5">
          <span className="bg-blue-500/30 backdrop-blur-md text-white text-xs font-semibold px-3.5 py-1.5 rounded-full border border-white/10 tracking-wider uppercase">
            About Us
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-tight">
            Connecting Customers with Trusted Local Businesses
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-blue-100 max-w-2xl mx-auto leading-relaxed">
            Welcome to TodayFix.in, India's premium, direct service directory designed to connect consumers with qualified professionals without transactional commission overheads.
          </p>
        </div>
      </section>

      {/* 2. Company Introduction */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-gray-100 rounded-3xl p-8 md:p-12 shadow-sm space-y-8">
          <div className="max-w-3xl space-y-4">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Who We Are</h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              At TodayFix.in, we understand how hard it is to locate certified electricians, reliable plumbers, or verified distributors in local neighborhoods. 
              Traditional models charge service fees, leading to inflated prices for clients and low margins for local shops. 
              <br /><br />
              Our portal provides a flat directory search engine. Registered vendors receive leads directly through our enquiries dispatch, keeping service prices competitive and local technicians visible.
            </p>
          </div>

          {/* Mission & Vision split grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-gray-100 pt-8">
            <div className="space-y-3 flex items-start gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl shrink-0 mt-1">
                <Compass className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-gray-900 text-lg">Our Mission</h3>
                <p className="text-gray-500 text-xs mt-1.5 leading-relaxed">
                  To empower service technicians and local merchants across India by offering commission-free direct directory routing, while ensuring clients connect with verified, vetted services.
                </p>
              </div>
            </div>

            <div className="space-y-3 flex items-start gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl shrink-0 mt-1">
                <Eye className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-gray-900 text-lg">Our Vision</h3>
                <p className="text-gray-500 text-xs mt-1.5 leading-relaxed">
                  To become the most reliable local services directory in India, fostering transparency, healthy community ratings, and localized search growth across 500+ tier-2 and tier-3 cities.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Why Choose TodayFix & Our Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">Why Choose TodayFix</h2>
          <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">
            Built on core values of transparency and service excellence
          </p>
        </div>

        {/* 4 Values Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((val, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4 hover:shadow-md transition-shadow">
              <div className="p-3.5 bg-blue-50 text-blue-600 rounded-2xl w-fit">{val.icon}</div>
              <h3 className="font-extrabold text-gray-900 text-lg tracking-tight">{val.title}</h3>
              <p className="text-gray-500 text-xs leading-relaxed">{val.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Statistics Section */}
      <section className="bg-white border-y border-gray-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, idx) => (
              <div key={idx} className="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-center space-y-3 shadow-sm hover:scale-[1.02] transition-transform">
                <div className="p-3 bg-white text-blue-600 rounded-xl w-fit mx-auto shadow-sm">{stat.icon}</div>
                <div>
                  <h3 className="text-3xl font-black text-gray-800 tracking-tight">{stat.value}</h3>
                  <p className="text-[10px] text-gray-400 font-extrabold uppercase mt-1 tracking-wider">
                    {stat.label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. How It Works Workflow */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-3xl font-black text-gray-900 tracking-tight font-sans">How It Works</h2>
          <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">
            Simple steps to connect customers with top local pros
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((st, idx) => (
            <div key={idx} className="relative bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
              {/* Step indicator */}
              <div className="absolute top-4 right-4 text-3xl font-black text-slate-100 select-none">
                {st.step}
              </div>

              {/* Icon */}
              <div className="p-3 bg-blue-600 rounded-2xl w-fit shadow-md shadow-blue-100">
                {st.icon}
              </div>

              {/* Text */}
              <div className="space-y-1 pt-2">
                <h4 className="font-extrabold text-gray-800 text-base">{st.title}</h4>
                <p className="text-gray-500 text-xs leading-relaxed">{st.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Call to Action Upgrade */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-800 rounded-3xl p-8 sm:p-12 text-center text-white relative overflow-hidden shadow-xl shadow-blue-100/50">
          <div className="absolute inset-0 z-0 opacity-10">
            <div className="absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-white blur-3xl"></div>
          </div>

          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">List Your Business Today</h2>
            <p className="text-sm text-blue-100 leading-relaxed max-w-md mx-auto">
              Get verified, show your professional services work galleries, and start receiving direct customer leads with zero commission.
            </p>
            <div className="pt-2">
              <Link
                href="/list-your-business"
                className="bg-white hover:bg-slate-100 text-blue-600 font-extrabold text-sm px-8 py-3.5 rounded-xl shadow-lg transition-colors cursor-pointer inline-block"
              >
                Register Business Now
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
