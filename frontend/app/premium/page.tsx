"use client";

/**
 * Premium Upgrade Membership Pricing Page Component
 * Renders tiered packages comparison with interactive styling.
 */

import React, { useState } from "react";
import { Check, ShieldCheck, Sparkles, Star, Zap, MessageSquare, Award } from "lucide-react";

export default function PremiumPage() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");

  const plans = [
    {
      name: "Basic Directory",
      priceMonthly: 0,
      priceYearly: 0,
      description: "Standard business listing on our Indian directory.",
      features: [
        "Business Profile listing",
        "Select Category & City",
        "Receive basic email enquiries",
        "Standard search results appearance"
      ],
      cta: "Current Plan",
      popular: false,
      color: "border-gray-200 bg-white",
      btnStyle: "bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-not-allowed"
    },
    {
      name: "Professional Growth",
      priceMonthly: 499,
      priceYearly: 4999,
      description: "Boost phone callbacks and capture qualified leads.",
      features: [
        "Professional listing verified badge",
        "Priority leads email alerts",
        "Display direct phone number",
        "Medium search rank weighting",
        "Add up to 3 gallery photos",
        "Standard support responses"
      ],
      cta: "Upgrade to Professional",
      popular: false,
      color: "border-gray-200 bg-white",
      btnStyle: "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-100"
    },
    {
      name: "Verified Premium Partner",
      priceMonthly: 999,
      priceYearly: 9999,
      description: "Dominant local search placement and instant lead routing.",
      features: [
        "Golden partner badge verification",
        "Top-of-search results ranking weight",
        "Unlimited photo upload galleries",
        "Instant SMS customer lead alerts",
        "Zero platform commissions on bookings",
        "24/7 dedicated support desk manager",
        "Featured on homepage lists rotating"
      ],
      cta: "Go Premium Partner",
      popular: true,
      color: "border-blue-500 bg-gradient-to-b from-blue-50/50 to-white shadow-xl shadow-blue-100/50 scale-105",
      btnStyle: "bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white shadow-lg shadow-blue-200"
    }
  ];

  const handleUpgradeSelection = (planName: string) => {
    if (planName === "Basic Directory") return;
    alert(`Thank you for choosing ${planName}! In production, this launches payment gateway options (e.g. Razorpay / Paytm).`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      
      {/* 1. Page Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="bg-blue-50 text-blue-600 text-xs font-extrabold uppercase px-3.5 py-1.5 rounded-full border border-blue-100 tracking-wider inline-flex items-center gap-1">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Premium Partnership</span>
        </span>
        <h1 className="text-4xl font-black text-gray-900 tracking-tight sm:text-5xl">
          Scale Your Business Across India
        </h1>
        <p className="text-gray-500 text-base leading-relaxed">
          Upgrade your listing visibility, get verified partner badges, and capture up to **10x more client leads** with priority search placement.
        </p>

        {/* Toggle Monthly/Yearly */}
        <div className="pt-4 flex items-center justify-center gap-3">
          <span className={`text-xs font-bold uppercase tracking-wider ${billingCycle === "monthly" ? "text-blue-600" : "text-gray-400"}`}>
            Billed Monthly
          </span>
          <button
            onClick={() => setBillingCycle(billingCycle === "monthly" ? "yearly" : "monthly")}
            className="w-12 bg-blue-600 p-0.5 rounded-full flex items-center transition-colors cursor-pointer"
          >
            <div className={`bg-white h-5 w-5 rounded-full shadow-sm transform transition-transform duration-300 ${billingCycle === "yearly" ? "translate-x-6" : "translate-x-0"}`}></div>
          </button>
          <span className={`text-xs font-bold uppercase tracking-wider ${billingCycle === "yearly" ? "text-blue-600" : "text-gray-400"}`}>
            Billed Yearly <span className="bg-emerald-50 text-emerald-600 text-[9px] font-extrabold px-1.5 py-0.5 rounded ml-1 border border-emerald-100">Save 20%</span>
          </span>
        </div>
      </div>

      {/* 2. Grid pricing panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-8 items-center max-w-6xl mx-auto">
        {plans.map((plan) => {
          const price = billingCycle === "monthly" ? plan.priceMonthly : plan.priceYearly;
          return (
            <div
              key={plan.name}
              className={`border rounded-3xl p-8 relative flex flex-col justify-between h-[520px] transition-all duration-300 ${plan.color}`}
            >
              {/* Popular tag */}
              {plan.popular && (
                <span className="absolute -top-3.5 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white text-[10px] font-extrabold tracking-widest uppercase px-4 py-1.5 rounded-full border border-blue-500 shadow-md">
                  Most Popular
                </span>
              )}

              <div className="space-y-6">
                <div>
                  <h3 className="font-extrabold text-gray-900 text-xl tracking-tight">{plan.name}</h3>
                  <p className="text-xs text-gray-400 mt-1 font-medium">{plan.description}</p>
                </div>

                {/* Price block */}
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-gray-900">₹{price.toLocaleString()}</span>
                  <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                    / {billingCycle === "monthly" ? "mo" : "yr"}
                  </span>
                </div>

                {/* Features Checklist */}
                <ul className="space-y-2.5 text-xs text-gray-600 leading-relaxed font-semibold">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Upgrade Action button */}
              <button
                onClick={() => handleUpgradeSelection(plan.name)}
                disabled={plan.name === "Basic Directory"}
                className={`w-full py-3.5 rounded-2xl font-extrabold text-xs transition-all text-center tracking-wider uppercase cursor-pointer ${plan.btnStyle}`}
              >
                {plan.cta}
              </button>
            </div>
          );
        })}
      </div>

      {/* 3. Bottom Trust Badge */}
      <div className="bg-slate-50 border border-slate-100 p-8 rounded-2xl max-w-4xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 mt-12">
        <div className="flex items-center gap-4 text-left">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl shrink-0">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-bold text-gray-800 text-sm">Need corporate custom solutions?</h4>
            <p className="text-gray-400 text-xs mt-0.5 leading-relaxed">
              We provide enterprise integrations, multi-state supplier licenses, and banner advertisements options.
            </p>
          </div>
        </div>
        <button
          onClick={() => alert("Enterprise callback requested. Our team will contact you shortly.")}
          className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 px-6 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-sm w-full md:w-auto text-center"
        >
          Contact Enterprise Desk
        </button>
      </div>

    </div>
  );
}
