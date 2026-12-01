"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, Calendar, DollarSign, Lock, PlusCircle, Sparkles, Unlock } from "lucide-react";
import { formatCurrency, formatHourRange, getTodayIsoDate } from "@/lib/domain";
import { CITY_OPTIONS, SPORT_OPTIONS } from "@/lib/validators";
import type { Booking, SlotStatusItem, SportType, Venue } from "@/lib/types";
import { useAuth } from "./AuthProvider";

export function PartnerClient({
  initialVenues,
  initialBookings,
}: {
  initialVenues: Venue[];
  initialBookings: Booking[];
}) {
  const { user, setUser, notify } = useAuth();
  const [venues, setVenues] = useState<Venue[]>(initialVenues);
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [selectedVenueId, setSelectedVenueId] = useState<string>(initialVenues[0]?.id ?? "");
  const [date, setDate] = useState(getTodayIsoDate());
  const [slots, setSlots] = useState<SlotStatusItem[]>([]);
  const [showAddVenue, setShowAddVenue] = useState(false);

  // New Venue Form
  const [vName, setVName] = useState("");
  const [vKind, setVKind] = useState<"TURF" | "PUBLIC_GROUND">("TURF");
  const [vSports, setVSports] = useState<SportType[]>(["Football"]);
  const [vCity, setVCity] = useState(user?.city || "Bengaluru");
  const [vNeighborhood, setVNeighborhood] = useState("Bellandur");
  const [vAddress, setVAddress] = useState("");
  const [vSurface, setVSurface] = useState("FIFA 50mm AstroTurf");
  const [vDimensions, setVDimensions] = useState("40m × 22m");
  const [vRate, setVRate] = useState(1500);
  const [vPeakRate, setVPeakRate] = useState(2100);
  const [vDescription, setVDescription] = useState("");

  const isOwner = user?.role === "VENUE_OWNER" || user?.role === "ADMIN";

  useEffect(() => {
    if (!selectedVenueId) return;
    let active = true;
    fetch(`/api/venues/${selectedVenueId}/slots?date=${encodeURIComponent(date)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (active && d.slots) setSlots(d.slots);
      });
    return () => {
      active = false;
    };
  }, [selectedVenueId, date]);

  async function switchToDemoOwner() {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "kabir@turffing.app", password: "turffing123" }),
    });
    const data = await res.json();
    if (res.ok && data.user) {
      setUser(data.user);
      notify("Signed in as Kabir Verma (Venue Partner)");
      window.location.reload();
    }
  }

  async function handleToggleBlock(hour: number, currentStatus: SlotStatusItem["status"]) {
    const action = currentStatus === "BLOCKED" ? "UNBLOCK" : "BLOCK";
    const res = await fetch(`/api/venues/${selectedVenueId}/slots`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, hour, action, reason: "Partner Maintenance" }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Could not update slot", "error");
      return;
    }
    setSlots(data.slots);
    notify(action === "BLOCK" ? "Slot blocked for maintenance" : "Slot reopened for bookings", "info");
  }

  async function handleCancelBooking(bookingId: string) {
    const res = await fetch(`/api/bookings/${bookingId}`, { method: "PATCH" });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Cancellation failed", "error");
      return;
    }
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? data.booking : b)));
    notify("Booking cancelled and slot released", "info");
  }

  async function handleAddVenue(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/venues", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: vName,
        kind: vKind,
        sportTypes: vSports,
        city: vCity,
        neighborhood: vNeighborhood,
        address: vAddress,
        surface: vSurface,
        dimensions: vDimensions,
        capacity: 18,
        hourlyRate: vRate,
        peakHourlyRate: vPeakRate,
        peakHours: [18, 19, 20, 21],
        openHour: 6,
        closeHour: 23,
        amenities: ["Floodlights", "Drinking Water", "Parking"],
        description: vDescription,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to register venue", "error");
      return;
    }
    setVenues((prev) => [data.venue, ...prev]);
    setSelectedVenueId(data.venue.id);
    setShowAddVenue(false);
    setVName("");
    setVAddress("");
    setVDescription("");
    notify(`Venue "${data.venue.name}" is now live on Turffing!`);
  }

  if (!isOwner) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <Building2 className="mx-auto h-12 w-12 text-emerald-700" />
        <h2 className="mt-4 text-2xl font-black text-slate-900">Turffing Venue Partner Portal</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
          Manage turf inventory, block maintenance windows, inspect booking revenue, and list new turfs. Switch to the demo Venue Partner account to test the full console.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={switchToDemoOwner}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
          >
            <Sparkles className="h-4 w-4 text-lime-300" />
            Switch to Demo Partner (Kabir Verma)
          </button>
          <Link
            href="/auth"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            Register as Venue Owner
          </Link>
        </div>
      </div>
    );
  }

  const confirmedBookings = bookings.filter((b) => b.status === "CONFIRMED");
  const totalRevenue = confirmedBookings.reduce((sum, b) => sum + b.totalAmount, 0);

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
            <span>Active Venues</span>
            <Building2 className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="mt-2 text-3xl font-black text-slate-900">{venues.length}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
            <span>Confirmed Bookings</span>
            <Calendar className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="mt-2 text-3xl font-black text-slate-900">{confirmedBookings.length}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
            <span>Booked Revenue</span>
            <DollarSign className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="mt-2 text-3xl font-black text-emerald-700">{formatCurrency(totalRevenue)}</div>
        </div>
      </div>

      {/* Slot Control Grid */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Live Slot Control & Maintenance Blocks</h2>
            <p className="text-xs text-slate-500">Click an available slot to block/unblock it for maintenance or private tournaments.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedVenueId}
              onChange={(e) => setSelectedVenueId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold"
            >
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
            />
            <button
              onClick={() => setShowAddVenue(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-800"
            >
              <PlusCircle className="h-4 w-4 text-lime-300" />
              Add Turf
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
          {slots.map((s) => {
            const isBooked = s.status === "BOOKED" || s.status === "YOUR_BOOKING";
            const isBlocked = s.status === "BLOCKED";
            return (
              <button
                key={s.hour}
                disabled={isBooked}
                onClick={() => handleToggleBlock(s.hour, s.status)}
                className={`flex flex-col justify-between rounded-xl border p-3 text-left transition ${
                  isBooked
                    ? "cursor-not-allowed border-sky-200 bg-sky-50 text-sky-900"
                    : isBlocked
                    ? "border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100"
                    : "border-emerald-200 bg-emerald-50/50 text-slate-900 hover:border-emerald-500"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>{s.label}</span>
                  {isBlocked ? <Lock className="h-3.5 w-3.5" /> : !isBooked && <Unlock className="h-3.5 w-3.5 text-emerald-600" />}
                </div>
                <span className="mt-1 text-[11px] font-semibold">
                  {isBooked ? "Booked" : isBlocked ? "Blocked (Tap to open)" : formatCurrency(s.price)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bookings Ledger */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="text-lg font-extrabold text-slate-900">Venue Bookings Ledger</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                <th className="py-2 pr-4">Code</th>
                <th className="py-2 pr-4">Venue</th>
                <th className="py-2 pr-4">Player</th>
                <th className="py-2 pr-4">Schedule</th>
                <th className="py-2 pr-4">Amount</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="py-3 pr-4 font-mono text-xs font-bold">{b.bookingCode}</td>
                  <td className="py-3 pr-4 font-semibold">{b.venueName}</td>
                  <td className="py-3 pr-4 text-slate-600">{b.userName ?? "Player"}</td>
                  <td className="py-3 pr-4 text-xs text-slate-600">
                    {b.date} · {formatHourRange(b.startHour, b.durationHours)}
                  </td>
                  <td className="py-3 pr-4 font-bold">{formatCurrency(b.totalAmount)}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                        b.status === "CONFIRMED" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="py-3">
                    {b.status === "CONFIRMED" && (
                      <button
                        onClick={() => handleCancelBooking(b.id)}
                        className="text-xs font-bold text-rose-600 hover:underline"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Venue Modal */}
      {showAddVenue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <form onSubmit={handleAddVenue} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl space-y-3">
            <h3 className="text-lg font-extrabold text-slate-900">Register New Turf / Ground</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600">Venue Name</label>
                <input
                  required
                  value={vName}
                  onChange={(e) => setVName(e.target.value)}
                  placeholder="e.g. Bellandur Velocity Turf"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Venue Type</label>
                <select
                  value={vKind}
                  onChange={(e) => setVKind(e.target.value as "TURF" | "PUBLIC_GROUND")}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="TURF">Commercial Turf</option>
                  <option value="PUBLIC_GROUND">Public Ground</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">City</label>
                <select
                  value={vCity}
                  onChange={(e) => setVCity(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  {CITY_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Neighborhood</label>
                <input
                  required
                  value={vNeighborhood}
                  onChange={(e) => setVNeighborhood(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600">Street Address</label>
                <input
                  required
                  value={vAddress}
                  onChange={(e) => setVAddress(e.target.value)}
                  placeholder="Outer Ring Road, Bellandur"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Surface</label>
                <input
                  required
                  value={vSurface}
                  onChange={(e) => setVSurface(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Dimensions</label>
                <input
                  required
                  value={vDimensions}
                  onChange={(e) => setVDimensions(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Base Rate (₹/hr)</label>
                <input
                  type="number"
                  value={vRate}
                  onChange={(e) => setVRate(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Peak Rate (₹/hr)</label>
                <input
                  type="number"
                  value={vPeakRate}
                  onChange={(e) => setVPeakRate(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600">Supported Sports</label>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {SPORT_OPTIONS.map((sp) => {
                    const active = vSports.includes(sp);
                    return (
                      <button
                        type="button"
                        key={sp}
                        onClick={() =>
                          setVSports((prev) =>
                            active && prev.length > 1 ? prev.filter((x) => x !== sp) : active ? prev : [...prev, sp]
                          )
                        }
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                          active ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {sp}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600">Description</label>
                <textarea
                  required
                  rows={2}
                  value={vDescription}
                  onChange={(e) => setVDescription(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddVenue(false)}
                className="rounded-xl px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
              >
                Publish Venue
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
