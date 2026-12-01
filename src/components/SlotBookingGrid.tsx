"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, CheckCircle2, Clock, Flame, Lock, Sparkles } from "lucide-react";
import { addDaysIsoDate, calculateBookingPrice, formatCurrency, formatHourRange, getTodayIsoDate } from "@/lib/domain";
import type { Booking, SlotStatusItem, SportType, Venue } from "@/lib/types";
import { useAuth } from "./AuthProvider";

export function SlotBookingGrid({
  venue,
  initialDate,
  initialSlots,
}: {
  venue: Venue;
  initialDate: string;
  initialSlots: SlotStatusItem[];
}) {
  const router = useRouter();
  const { user, notify } = useAuth();
  const [date, setDate] = useState(initialDate);
  const [slots, setSlots] = useState<SlotStatusItem[]>(initialSlots);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [durationHours, setDurationHours] = useState(1);
  const [sport, setSport] = useState<SportType>(venue.sportTypes[0] ?? "Football");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const today = getTodayIsoDate();
  const quickDates = [
    { label: "Today", value: today },
    { label: "Tomorrow", value: addDaysIsoDate(today, 1) },
    { label: "+2 Days", value: addDaysIsoDate(today, 2) },
  ];

  useEffect(() => {
    let active = true;
    async function loadSlots() {
      setLoadingSlots(true);
      try {
        const res = await fetch(`/api/venues/${venue.id}/slots?date=${encodeURIComponent(date)}`, {
          cache: "no-store",
        });
        if (res.ok && active) {
          const data = (await res.json()) as { slots: SlotStatusItem[] };
          setSlots(data.slots);
          setSelectedHour(null);
        }
      } finally {
        if (active) setLoadingSlots(false);
      }
    }
    loadSlots();
    return () => {
      active = false;
    };
  }, [date, venue.id]);

  function isWindowFree(startHour: number, duration: number): boolean {
    for (let h = startHour; h < startHour + duration; h++) {
      const slot = slots.find((s) => s.hour === h);
      if (!slot || (slot.status !== "AVAILABLE" && slot.status !== "PEAK")) {
        return false;
      }
    }
    return true;
  }

  const pricing =
    selectedHour !== null ? calculateBookingPrice(venue, selectedHour, durationHours) : null;

  async function handleBook() {
    if (selectedHour === null) return;
    if (!user) {
      notify("Please sign in (or click Demo Player in the top bar) to reserve this slot", "info");
      router.push("/auth");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          venueId: venue.id,
          date,
          startHour: selectedHour,
          durationHours,
          sport,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Slot could not be reserved", "error");
        return;
      }

      setConfirmedBooking(data.booking);
      notify(`Slot confirmed! Pass ${data.booking.bookingCode}`);
      setSelectedHour(null);
      setNotes("");

      const refreshRes = await fetch(`/api/venues/${venue.id}/slots?date=${encodeURIComponent(date)}`, {
        cache: "no-store",
      });
      if (refreshRes.ok) {
        const refreshed = await refreshRes.json();
        setSlots(refreshed.slots);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            {venue.kind === "PUBLIC_GROUND" ? "Public Ground Schedule & Match Check" : "Real-Time Slot Matrix"}
          </h2>
          <p className="text-sm text-slate-500">
            {venue.kind === "PUBLIC_GROUND"
              ? "Reserve a community coordination window (always free) or host a pickup match directly."
              : "Pick a date and duration. Locks are atomic to guarantee zero double-bookings."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {quickDates.map((d) => (
            <button
              key={d.value}
              onClick={() => setDate(d.value)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                date === d.value
                  ? "bg-emerald-700 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {d.label}
            </button>
          ))}
          <input
            type="date"
            value={date}
            min={today}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
          />
        </div>
      </div>

      {confirmedBooking && (
        <div className="mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
            <div>
              <p className="text-sm font-extrabold text-emerald-950">
                Booking Confirmed · Code <span className="font-mono">{confirmedBooking.bookingCode}</span>
              </p>
              <p className="text-xs text-emerald-800">
                {confirmedBooking.date} · {formatHourRange(confirmedBooking.startHour, confirmedBooking.durationHours)} ·{" "}
                {formatCurrency(confirmedBooking.totalAmount)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/host?venueId=${venue.id}&bookingId=${confirmedBooking.id}&date=${confirmedBooking.date}&startHour=${confirmedBooking.startHour}&duration=${confirmedBooking.durationHours}`}
              className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-800"
            >
              Turn Into Open Match
            </Link>
            <Link
              href="/dashboard"
              className="rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
            >
              View Pass
            </Link>
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm border border-emerald-300 bg-emerald-50" /> Available
          </span>
          {venue.kind === "TURF" && (
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-sm border border-amber-300 bg-amber-50" /> Peak Floodlights
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-slate-200" /> Booked / Blocked
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-sky-600" /> Your Booking
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-500">Duration:</span>
          {[1, 2, 3].map((d) => (
            <button
              key={d}
              onClick={() => setDurationHours(d)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                durationHours === d
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {d} hr{d > 1 ? "s" : ""}
            </button>
          ))}
        </div>
      </div>

      {loadingSlots ? (
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div key={idx} className="h-16 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {slots.map((slot) => {
            const selectable = isWindowFree(slot.hour, durationHours);
            const isSelected =
              selectedHour !== null && slot.hour >= selectedHour && slot.hour < selectedHour + durationHours;

            return (
              <button
                key={slot.hour}
                disabled={!selectable && !isSelected}
                onClick={() => setSelectedHour(slot.hour)}
                className={`flex flex-col items-start justify-between rounded-xl border p-3 text-left transition ${
                  isSelected
                    ? "border-emerald-700 bg-emerald-700 text-white ring-2 ring-emerald-300"
                    : slot.status === "YOUR_BOOKING"
                    ? "border-sky-300 bg-sky-50 text-sky-900"
                    : slot.status === "BOOKED" || slot.status === "BLOCKED"
                    ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                    : !selectable
                    ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400 opacity-70"
                    : slot.isPeak
                    ? "border-amber-200 bg-amber-50/70 text-slate-900 hover:border-amber-400"
                    : "border-emerald-200 bg-emerald-50/60 text-slate-900 hover:border-emerald-500"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-xs font-bold">{slot.label}</span>
                  {slot.isPeak && !isSelected && slot.status === "PEAK" && (
                    <Flame className="h-3.5 w-3.5 text-amber-500" />
                  )}
                  {(slot.status === "BOOKED" || slot.status === "BLOCKED") && (
                    <Lock className="h-3 w-3 text-slate-400" />
                  )}
                </div>
                <span className={`mt-1 text-xs font-extrabold ${isSelected ? "text-lime-200" : ""}`}>
                  {slot.status === "YOUR_BOOKING"
                    ? slot.bookingCode ?? "Reserved"
                    : slot.status === "BLOCKED"
                    ? "Blocked"
                    : slot.status === "BOOKED"
                    ? "Booked"
                    : formatCurrency(slot.price)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {selectedHour !== null && pricing?.valid && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="space-y-3 flex-1">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Calendar className="h-4 w-4 text-emerald-700" />
                {date} · <Clock className="h-4 w-4 text-emerald-700" />
                {formatHourRange(selectedHour, durationHours)}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Sport</label>
                  <select
                    value={sport}
                    onChange={(e) => setSport(e.target.value as SportType)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium"
                  >
                    {venue.sportTypes.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Booking Note (optional)</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Need bibs & match ball"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2 border-t border-slate-200 pt-3 md:border-t-0 md:pt-0">
              <div className="text-right">
                <span className="text-xs font-medium text-slate-500">Total Slot Fee</span>
                <div className="text-2xl font-black text-slate-900">{formatCurrency(pricing.totalAmount)}</div>
              </div>
              <button
                disabled={submitting}
                onClick={handleBook}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4 text-lime-300" />
                {submitting ? "Reserving..." : "Confirm Instant Booking"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
