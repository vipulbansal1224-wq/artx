"use client";

import React, { useState } from "react";
import { Check, Sparkles, Zap } from "lucide-react";
import { useSoundForge } from "@/lib/store";
import type { UserProfile } from "@/lib/types";

interface PlanDef {
  id: UserProfile["plan"];
  name: string;
  badge?: string;
  inrMonthly: number;
  inrAnnual: number;
  usdMonthly: number;
  usdAnnual: number;
  credits: string;
  desc: string;
  highlight?: string;
  features: string[];
}

const PLANS: PlanDef[] = [
  {
    id: "free",
    name: "Free",
    inrMonthly: 0,
    inrAnnual: 0,
    usdMonthly: 0,
    usdAnnual: 0,
    credits: "50 credits / day",
    desc: "Try SoundForge and create music for free.",
    features: [
      "50 daily song credits",
      "Simple & Custom Mode",
      "Auto-write lyrics (EN/HI)",
      "WAV preview & playback",
      "Personal non-commercial use",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    badge: "Most Popular",
    inrMonthly: 850,
    inrAnnual: 680,
    usdMonthly: 10,
    usdAnnual: 8,
    credits: "2,500 credits / mo",
    desc: "For creators publishing music regularly.",
    highlight: "border-[#ff5f6d]/50 bg-gradient-to-b from-[#23141a] to-[#111116]",
    features: [
      "2,500 monthly credits",
      "Full commercial usage rights",
      "Priority generation queue",
      "Unlimited WAV downloads",
      "Access to v4.5 Pro model",
    ],
  },
  {
    id: "premier",
    name: "Premier",
    badge: "Best Value",
    inrMonthly: 2500,
    inrAnnual: 2000,
    usdMonthly: 30,
    usdAnnual: 24,
    credits: "10,000 credits / mo",
    desc: "For power producers, agencies & studios.",
    highlight: "border-[#e62e9c]/50 bg-gradient-to-b from-[#211328] to-[#111116]",
    features: [
      "10,000 monthly credits",
      "Commercial + client licensing",
      "Advanced BPM & stem controls",
      "Dedicated fast API lane",
      "Up to 10 concurrent renders",
    ],
  },
  {
    id: "studio",
    name: "Platinum",
    badge: "Top Tier",
    inrMonthly: 11500,
    inrAnnual: 9500,
    usdMonthly: 120,
    usdAnnual: 100,
    credits: "25,000 credits / mo",
    desc: "High-volume music generation for teams.",
    highlight: "border-sky-400/40 bg-gradient-to-b from-[#131a26] to-[#111116]",
    features: [
      "25,000 monthly song credits",
      "White-label SaaS API access",
      "Team seats & shared library",
      "Custom model fine-tuning slot",
      "Priority 24/7 creator support",
    ],
  },
];

export default function PricingPage() {
  const { user, upgradePlan } = useSoundForge();
  const [annual, setAnnual] = useState(true);
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-8 py-12">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1 text-xs font-semibold text-[#ff9b70] mb-4">
          <Sparkles className="h-3.5 w-3.5" />
          Customer SaaS Plans
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          Start making music for free
        </h1>
        <p className="mt-3 text-sm sm:text-base text-zinc-400">
          Flexible monthly & annual plans for solo creators and businesses. Ready to connect Stripe
          or Razorpay for live customer payments.
        </p>

        {/* Billing & Currency Toggles */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex rounded-full border border-white/12 bg-[#121217] p-1">
            <button
              onClick={() => setAnnual(false)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                !annual ? "bg-white text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setAnnual(true)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                annual ? "bg-white text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              Annual <span className="text-[#ff5f6d] ml-1">-20%</span>
            </button>
          </div>

          <div className="inline-flex rounded-full border border-white/12 bg-[#121217] p-1">
            <button
              onClick={() => setCurrency("INR")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                currency === "INR" ? "bg-white/15 text-white" : "text-zinc-400 hover:text-white"
              }`}
            >
              ₹ INR
            </button>
            <button
              onClick={() => setCurrency("USD")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                currency === "USD" ? "bg-white/15 text-white" : "text-zinc-400 hover:text-white"
              }`}
            >
              $ USD
            </button>
          </div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {PLANS.map((plan) => {
          const price =
            currency === "INR"
              ? annual
                ? plan.inrAnnual
                : plan.inrMonthly
              : annual
                ? plan.usdAnnual
                : plan.usdMonthly;
          const symbol = currency === "INR" ? "₹" : "$";
          const isActive = user.plan === plan.id;

          return (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-3xl border p-6 ${
                plan.highlight || "border-white/[0.09] bg-[#111116]"
              }`}
            >
              {plan.badge && (
                <span className="mb-3 inline-flex w-fit rounded-full suno-gradient-btn px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  {plan.badge}
                </span>
              )}
              <h2 className="text-xl font-bold text-white">{plan.name}</h2>
              <p className="mt-1 text-xs text-zinc-400">{plan.desc}</p>

              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-white">
                  {symbol}
                  {price.toLocaleString()}
                </span>
                <span className="text-xs text-zinc-400">/ month</span>
              </div>

              <div className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
                <Zap className="h-3.5 w-3.5" />
                {plan.credits}
              </div>

              <button
                onClick={() => upgradePlan(plan.id)}
                className={`mt-5 w-full rounded-full py-2.5 text-sm font-bold transition-all ${
                  isActive
                    ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                    : plan.id === "pro" || plan.id === "premier"
                      ? "suno-gradient-btn text-white shadow-lg shadow-[#ff5f6d]/20"
                      : "bg-white text-black hover:bg-zinc-200"
                }`}
              >
                {isActive ? "Current Plan" : `Switch to ${plan.name} (Demo)`}
              </button>

              <ul className="mt-6 space-y-2.5 flex-1">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2 text-xs text-zinc-300">
                    <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    {feat}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Note for Owner */}
      <div className="mt-10 rounded-2xl border border-white/[0.08] bg-[#111116] p-5 text-center text-xs text-zinc-400">
        Demo mode enabled: switching plans immediately updates your local credit balance so you can
        test the full customer flow. Connect Razorpay or Stripe webhooks to accept real payments.
      </div>
    </div>
  );
}
