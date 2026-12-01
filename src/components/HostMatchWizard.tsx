"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, CheckCircle2, MapPin, Sparkles, Users } from "lucide-react";
import { calculateBookingPrice, calculateCostPerPlayer, formatCurrency, formatHour, getTodayIsoDate } from "@/lib/domain";
import { CITY_OPTIONS, SKILL_OPTIONS, SPORT_OPTIONS } from "@/lib/validators";
import type { SkillLevel, SportType, Venue } from "@/lib/types";
import { useAuth } from "./AuthProvider";

export function HostMatchWizard({
  venues,
  initialCity = "ALL",
  presetVenueId,
  presetBookingId,
  presetDate,
  presetStartHour,
  presetDuration,
}: {
  venues: Venue[];
  initialCity?: string;
  presetVenueId?: string;
  presetBookingId?: string;
  presetDate?: string;
  presetStartHour?: number;
  presetDuration?: number;
}) {
  const router = useRouter();
  const { user, city: globalCity, setCity: setGlobalCity, notify } = useAuth();
  const activeCity = presetVenueId ? "ALL" : globalCity || initialCity;

  const visibleVenues = useMemo(
    () => (activeCity === "ALL" ? venues : venues.filter((v) => v.city === activeCity)),
    [venues, activeCity]
  );

  const initialVenue =
    venues.find((v) => v.id === presetVenueId) ?? visibleVenues[0] ?? venues[0];

  const [venueId, setVenueId] = useState(initialVenue?.id ?? "");
  const [sport, setSport] = useState<SportType>(initialVenue?.sportTypes[0] ?? "Football");
  const [format, setFormat] = useState("6v6");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(presetDate || getTodayIsoDate());
  const [startHour, setStartHour] = useState(presetStartHour ?? 19);
  const [durationHours, setDurationHours] = useState(presetDuration ?? 1);
  const [maxPlayers, setMaxPlayers] = useState(12);
  const [skillLevel, setSkillLevel] = useState<SkillLevel>("INTERMEDIATE");
  const [visibility, setVisibility] = useState<"PUBLIC" | "INVITE_ONLY">("PUBLIC");
  const [description, setDescription] = useState("");
  const [bookSlotNow, setBookSlotNow] = useState(!presetBookingId);
  const [submitting, setSubmitting] = useState(false);

  const selectedVenue = useMemo(() => venues.find((v) => v.id === venueId) ?? venues[0], [venues, venueId]);

  const slotEstimate = useMemo(() => {
    if (!selectedVenue) return { valid: false, totalAmount: 0 };
    return calculateBookingPrice(selectedVenue, startHour, durationHours);
  }, [selectedVenue, startHour, durationHours]);

  const suggestedSplit = useMemo(() => {
    if (!selectedVenue || selectedVenue.kind === "PUBLIC_GROUND") return 0;
    return calculateCostPerPlayer(slotEstimate.totalAmount, maxPlayers);
  }, [selectedVenue, slotEstimate.totalAmount, maxPlayers]);

  const [customCostPerPlayer, setCustomCostPerPlayer] = useState<number | null>(null);
  const effectiveCost =
    selectedVenue?.kind === "PUBLIC_GROUND"
      ? 0
      : customCostPerPlayer !== null
      ? customCostPerPlayer
      : suggestedSplit;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      notify("Sign in (or click Demo Player) to host a match", "info");
      router.push("/auth");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim() || `${selectedVenue?.neighborhood ?? "Local"} ${format} ${sport}`,
          sport,
          format,
          venueId,
          bookingId: presetBookingId ?? null,
          date,
          startHour,
          durationHours,
          maxPlayers,
          costPerPlayer: effectiveCost,
          skillLevel,
          visibility,
          description:
            description.trim() ||
            `Open ${format} ${sport} match at ${selectedVenue?.name}. Arrive 10 minutes before kickoff.`,
          bookSlotNow: selectedVenue?.kind === "TURF" ? bookSlotNow : false,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Could not create match", "error");
        return;
      }
      notify("Match published! Opening lobby...");
      router.push(`/matches/${data.match.id}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        {/* Step 1: Venue */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <MapPin className="h-5 w-5 text-emerald-700" />
              1. Choose Turf or Public Ground
            </h2>
            <select
              value={activeCity}
              onChange={(e) => {
                const next = e.target.value;
                setGlobalCity(next);
                const first = next === "ALL" ? venues[0] : venues.find((v) => v.city === next);
                if (first) setVenueId(first.id);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700"
            >
              <option value="ALL">All Cities</option>
              {CITY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {visibleVenues.map((v) => {
              const active = v.id === venueId;
              return (
                <button
                  type="button"
                  key={v.id}
                  onClick={() => {
                    setVenueId(v.id);
                    if (!v.sportTypes.includes(sport)) {
                      setSport(v.sportTypes[0]);
                    }
                    setCustomCostPerPlayer(null);
                  }}
                  className={`rounded-xl border p-3.5 text-left transition ${
                    active
                      ? "border-emerald-700 bg-emerald-50 ring-2 ring-emerald-200"
                      : "border-slate-200 bg-white hover:border-emerald-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                      {v.kind === "PUBLIC_GROUND" ? "Public Ground · Free" : "Verified Turf"}
                    </span>
                    <span className="text-xs font-bold text-slate-800">
                      {v.hourlyRate === 0 ? "Free" : `₹${v.hourlyRate}/hr`}
                    </span>
                  </div>
                  <div className="mt-1 text-sm font-extrabold text-slate-900">{v.name}</div>
                  <div className="text-xs text-slate-500">
                    {v.neighborhood} · {v.sportTypes.join(", ")}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Match Details */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <Calendar className="h-5 w-5 text-emerald-700" />
            2. Match Format, Time & Roster
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600">Match Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={`e.g. ${selectedVenue?.neighborhood ?? "Evening"} Floodlight ${format}`}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600">Sport</label>
              <select
                value={sport}
                onChange={(e) => setSport(e.target.value as SportType)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium"
              >
                {SPORT_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600">Format</label>
              <input
                type="text"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                placeholder="e.g. 5v5, 7v7, Box Cricket, Doubles"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600">Date</label>
              <input
                type="date"
                value={date}
                min={getTodayIsoDate()}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-600">Kickoff</label>
                <select
                  value={startHour}
                  onChange={(e) => setStartHour(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 text-sm"
                >
                  {Array.from({ length: 17 }, (_, i) => i + 6).map((h) => (
                    <option key={h} value={h}>
                      {formatHour(h)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Duration</label>
                <select
                  value={durationHours}
                  onChange={(e) => setDurationHours(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 text-sm"
                >
                  <option value={1}>1 Hour</option>
                  <option value={2}>2 Hours</option>
                  <option value={3}>3 Hours</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600">Max Players</label>
              <input
                type="number"
                min={2}
                max={30}
                value={maxPlayers}
                onChange={(e) => {
                  setMaxPlayers(Number(e.target.value));
                  setCustomCostPerPlayer(null);
                }}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600">Skill Level</label>
              <select
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
              >
                {SKILL_OPTIONS.map((sk) => (
                  <option key={sk} value={sk}>
                    {sk}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600">Visibility</label>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as "PUBLIC" | "INVITE_ONLY")}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
              >
                <option value="PUBLIC">Public (Open to local players)</option>
                <option value="INVITE_ONLY">Invite-Only (Squad & friends)</option>
              </select>
            </div>

            {selectedVenue?.kind === "TURF" && (
              <div>
                <label className="block text-xs font-bold text-slate-600">Cost Per Player (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={effectiveCost}
                  onChange={(e) => setCustomCostPerPlayer(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600">Match Notes & Kit Instructions</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mention turf studs/flats policy, bib colors, goalkeeper rotation, or meeting gate..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Summary & Publish Sidebar */}
      <div className="space-y-4">
        <div className="sticky top-20 rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white shadow-md">
          <h3 className="text-lg font-extrabold text-lime-300">Match Summary</h3>
          <div className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-slate-300">
              <span>Venue</span>
              <span className="font-bold text-white text-right">{selectedVenue?.name}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Schedule</span>
              <span className="font-bold text-white">
                {date} · {formatHour(startHour)}
              </span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Roster Cap</span>
              <span className="font-bold text-white flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-lime-300" /> {maxPlayers} players
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-800 pt-2.5 text-slate-300">
              <span>Estimated Slot Fee</span>
              <span className="font-bold text-white">
                {selectedVenue?.kind === "PUBLIC_GROUND" ? "Free" : formatCurrency(slotEstimate.totalAmount)}
              </span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Per-Player Split</span>
              <span className="text-lg font-black text-lime-300">
                {effectiveCost === 0 ? "Free" : `${formatCurrency(effectiveCost)}`}
              </span>
            </div>
          </div>

          {selectedVenue?.kind === "TURF" && !presetBookingId && (
            <label className="mt-5 flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-700 bg-slate-800/80 p-3 text-xs text-slate-200">
              <input
                type="checkbox"
                checked={bookSlotNow}
                onChange={(e) => setBookSlotNow(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-lime-400"
              />
              <span>
                <strong>Atomically lock & book this turf slot now</strong> (uncheck if you already reserved it offline)
              </span>
            </label>
          )}

          {presetBookingId && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-900/60 p-3 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-lime-300" />
              Linked to your existing turf booking!
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-lime-400 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-lime-300 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {submitting ? "Publishing Match..." : "Publish Match & Open Lobby"}
          </button>
        </div>
      </div>
    </form>
  );
}
