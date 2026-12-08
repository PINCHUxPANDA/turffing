"use client";

import React, { useState } from "react";
import { CheckCircle2, Copy, Mail, MapPin, MessageSquare, Phone, Send, User } from "lucide-react";
import { CITY_OPTIONS } from "@/lib/validators";
import type { ContactSubmission } from "@/lib/types";
import { useAuth } from "./AuthProvider";

const TOPICS = [
  "Turf Partnership",
  "Booking Support",
  "Match & Squad Help",
  "Feedback",
] as const;

export function ContactClient({ initialCity = "Bengaluru" }: { initialCity?: string }) {
  const { user, city: activeCity, notify } = useAuth();
  const defaultCity = activeCity && activeCity !== "ALL" ? activeCity : initialCity;

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState(defaultCity);
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>("Turf Partnership");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<ContactSubmission | null>(null);

  async function copyValue(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      notify(`${label} copied: ${value}`, "info");
    } catch {
      notify(`${label}: ${value}`, "info");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, city, topic, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Please check your inquiry details", "error");
        return;
      }
      setSubmitted(data.submission);
      setMessage("");
      notify(`Inquiry submitted! Ticket ${data.submission.ticketCode}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Direct Contact Details Card */}
      <div className="space-y-5 lg:col-span-5">
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-emerald-900 p-6 text-white shadow-md sm:p-8">
          <span className="inline-flex rounded-full bg-lime-400 px-3 py-1 text-xs font-black text-slate-950 uppercase">
            Direct Support & Partnerships
          </span>
          <h2 className="mt-4 text-2xl font-black tracking-tight">Get in touch with Turffing</h2>
          <p className="mt-2 text-sm text-emerald-100/85">
            Want to onboard your turf, organize a corporate tournament, or get help with a booking? Reach out directly.
          </p>

          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-3.5 rounded-2xl border border-white/15 bg-white/10 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lime-400 text-slate-950">
                <User className="h-5 w-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">Contact Person</div>
                <div className="text-base font-extrabold text-white">Chaitanya Rawat</div>
                <div className="text-xs text-emerald-100/80">Founder & Platform Lead</div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 p-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-lime-300">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">Phone / WhatsApp</div>
                  <a href="tel:7011296378" className="text-base font-extrabold text-white hover:text-lime-300">
                    7011296378
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyValue("Phone number", "7011296378")}
                className="rounded-lg bg-white/15 p-2 text-emerald-100 hover:bg-white/25"
                title="Copy phone number"
              >
                <Copy className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 p-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-lime-300">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">Email</div>
                  <a
                    href="mailto:chaitanyarawat2006@gmail.com"
                    className="block truncate text-sm font-extrabold text-white hover:text-lime-300 sm:text-base"
                  >
                    chaitanyarawat2006@gmail.com
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyValue("Email", "chaitanyarawat2006@gmail.com")}
                className="shrink-0 rounded-lg bg-white/15 p-2 text-emerald-100 hover:bg-white/25"
                title="Copy email address"
              >
                <Copy className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-xs text-emerald-100">
              <MapPin className="h-4 w-4 shrink-0 text-lime-300" />
              Operating across Bengaluru, Mumbai, Delhi NCR, Hyderabad & Pune
            </div>
          </div>
        </div>
      </div>

      {/* Message Form */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
        {submitted ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-2xl font-black text-slate-900">Message Received!</h3>
            <p className="mt-2 max-w-md text-sm text-slate-600">
              Thanks, <strong>{submitted.name}</strong>. Your inquiry under <strong>{submitted.topic}</strong> has been logged with ticket{" "}
              <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono text-xs font-bold text-emerald-800">
                {submitted.ticketCode}
              </span>
              . Chaitanya Rawat will get back to you at <strong>{submitted.email}</strong>.
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(null)}
              className="mt-6 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-emerald-700" />
              <h2 className="text-xl font-extrabold text-slate-900">Send Us a Message</h2>
            </div>
            <p className="text-sm text-slate-500">
              Drop a note about listing your turf, match support, or feedback and we&apos;ll respond promptly.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-600">Your Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600">Phone Number (optional)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 7011296378"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600">City</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium"
                >
                  {CITY_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600">Topic</label>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {TOPICS.map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => setTopic(t)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      topic === t
                        ? "bg-emerald-700 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600">Message</label>
              <textarea
                required
                minLength={10}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your turf, booking ID, or question..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-50"
            >
              <Send className="h-4 w-4 text-lime-300" />
              {submitting ? "Sending..." : "Submit Message"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
