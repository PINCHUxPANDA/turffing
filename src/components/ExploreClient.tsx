"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { MapPin, Search, SlidersHorizontal, Trophy } from "lucide-react";
import { CITY_OPTIONS, SPORT_OPTIONS } from "@/lib/validators";
import type { MatchSummary, Venue } from "@/lib/types";
import { useAuth } from "./AuthProvider";
import { MatchCard } from "./MatchCard";
import { VenueCard } from "./VenueCard";

export function ExploreClient({
  initialMatches,
  initialVenues,
  initialCity = "ALL",
}: {
  initialMatches: MatchSummary[];
  initialVenues: Venue[];
  initialCity?: string;
}) {
  const { city: globalCity, setCity: setGlobalCity } = useAuth();
  const activeCity = globalCity || initialCity;
  const [tab, setTab] = useState<"matches" | "venues">("matches");
  const [sport, setSport] = useState<string>("ALL");
  const [venueKind, setVenueKind] = useState<string>("ALL");
  const [query, setQuery] = useState("");
  const [selectedVenueId, setSelectedVenueId] = useState<string | null>(initialVenues[0]?.id ?? null);

  const filteredMatches = useMemo(() => {
    return initialMatches.filter((m) => {
      if (activeCity !== "ALL" && m.venueCity !== activeCity) return false;
      if (sport !== "ALL" && m.sport !== sport) return false;
      if (venueKind !== "ALL" && m.venueKind !== venueKind) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${m.title} ${m.venueName} ${m.venueNeighborhood} ${m.venueCity} ${m.sport}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [initialMatches, activeCity, sport, venueKind, query]);

  const filteredVenues = useMemo(() => {
    return initialVenues.filter((v) => {
      if (activeCity !== "ALL" && v.city !== activeCity) return false;
      if (sport !== "ALL" && !v.sportTypes.includes(sport as Venue["sportTypes"][number])) return false;
      if (venueKind !== "ALL" && v.kind !== venueKind) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${v.name} ${v.neighborhood} ${v.city} ${v.address} ${v.sportTypes.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [initialVenues, activeCity, sport, venueKind, query]);

  const selectedVenue = filteredVenues.find((v) => v.id === selectedVenueId) ?? filteredVenues[0] ?? null;

  // Normalize lat/lng onto 10..90% of interactive SVG map canvas based on visible venues
  const bounds = useMemo(() => {
    const source = filteredVenues.length > 0 ? filteredVenues : initialVenues;
    const lats = source.map((v) => v.latitude);
    const lngs = source.map((v) => v.longitude);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const latPad = Math.max(0.015, (maxLat - minLat) * 0.25);
    const lngPad = Math.max(0.015, (maxLng - minLng) * 0.25);
    return {
      minLat: minLat - latPad,
      maxLat: maxLat + latPad,
      minLng: minLng - lngPad,
      maxLng: maxLng + lngPad,
    };
  }, [filteredVenues, initialVenues]);

  function projectPin(v: Venue) {
    const x =
      14 +
      ((v.longitude - bounds.minLng) / Math.max(0.01, bounds.maxLng - bounds.minLng)) * 72;
    const y =
      84 -
      ((v.latitude - bounds.minLat) / Math.max(0.01, bounds.maxLat - bounds.minLat)) * 68;
    return { x, y };
  }

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1 w-fit">
            <button
              onClick={() => setTab("matches")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold transition ${
                tab === "matches" ? "bg-white text-emerald-800 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Trophy className="h-4 w-4" />
              Open Matches ({filteredMatches.length})
            </button>
            <button
              onClick={() => setTab("venues")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold transition ${
                tab === "venues" ? "bg-white text-emerald-800 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <MapPin className="h-4 w-4" />
              Turfs & Grounds ({filteredVenues.length})
            </button>
          </div>

          <div className="flex flex-1 flex-wrap items-center gap-3 lg:justify-end">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Indiranagar, Arena 77, 6v6..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-emerald-700" />
              <select
                value={activeCity}
                onChange={(e) => setGlobalCity(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700"
              >
                <option value="ALL">All Cities</option>
                {CITY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <SlidersHorizontal className="h-4 w-4 text-slate-400" />
              <select
                value={venueKind}
                onChange={(e) => setVenueKind(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700"
              >
                <option value="ALL">All Surfaces</option>
                <option value="TURF">Commercial Turfs</option>
                <option value="PUBLIC_GROUND">Public Grounds (Free)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => setSport("ALL")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              sport === "ALL" ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All Sports
          </button>
          {SPORT_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => setSport(s)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                sport === s ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Split Explorer: Interactive Map + Cards */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 xl:col-span-8">
          {tab === "matches" ? (
            filteredMatches.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <p className="text-base font-bold text-slate-800">No matches match your filters yet.</p>
                <p className="mt-1 text-sm text-slate-500">Be the captain — start a pickup match in under 60 seconds.</p>
                <Link
                  href="/host"
                  className="mt-4 inline-flex rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white"
                >
                  Host a Match
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredMatches.map((m) => (
                  <MatchCard key={m.id} match={m} />
                ))}
              </div>
            )
          ) : filteredVenues.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-base font-bold text-slate-800">No venues found for these filters.</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredVenues.map((v) => (
                <VenueCard key={v.id} venue={v} />
              ))}
            </div>
          )}
        </div>

        {/* Interactive Neighborhood Radar Map */}
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Neighborhood Pitch Map</h3>
                <p className="text-xs text-slate-500">Click any pin to inspect venue & open games</p>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold">
                <span className="flex items-center gap-1 text-emerald-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Turf
                </span>
                <span className="flex items-center gap-1 text-teal-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-lime-500" /> Public
                </span>
              </div>
            </div>

            <div className="turf-grid-bg relative mt-3 h-80 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              {/* Decorative road lines */}
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full pointer-events-none">
                <path d="M 0 35 Q 45 25 100 45" stroke="#cbd5e1" strokeWidth="1.2" fill="none" />
                <path d="M 28 0 Q 38 50 22 100" stroke="#cbd5e1" strokeWidth="1.2" fill="none" />
                <path d="M 65 0 L 72 100" stroke="#e2e8f0" strokeWidth="1" fill="none" />
              </svg>

              {filteredVenues.map((v) => {
                const { x, y } = projectPin(v);
                const active = selectedVenue?.id === v.id;
                const isPublic = v.kind === "PUBLIC_GROUND";
                return (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVenueId(v.id)}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 transition-transform ${
                      active ? "z-20 scale-115" : "z-10 hover:scale-110"
                    }`}
                    title={v.name}
                  >
                    <div
                      className={`flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-extrabold shadow-md ${
                        active
                          ? "border-slate-900 bg-slate-900 text-lime-300"
                          : isPublic
                          ? "border-lime-600 bg-lime-400 text-slate-950"
                          : "border-emerald-800 bg-emerald-700 text-white"
                      }`}
                    >
                      <MapPin className="h-3 w-3" />
                      <span className="max-w-[90px] truncate">{v.neighborhood.split("/")[0].trim()}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedVenue && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                      {selectedVenue.kind === "PUBLIC_GROUND" ? "Free Public Ground" : "Commercial Turf"}
                    </span>
                    <h4 className="text-sm font-extrabold text-slate-900">{selectedVenue.name}</h4>
                    <p className="text-xs text-slate-500">{selectedVenue.address}</p>
                  </div>
                  <span className="rounded-lg bg-white px-2 py-1 text-xs font-bold text-slate-900 border border-slate-200">
                    {selectedVenue.hourlyRate === 0 ? "Free" : `₹${selectedVenue.hourlyRate}/hr`}
                  </span>
                </div>
                <div className="mt-3 flex gap-2">
                  <Link
                    href={`/venues/${selectedVenue.slug}`}
                    className="flex-1 rounded-lg bg-emerald-700 py-2 text-center text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    View Slots & Details
                  </Link>
                  <Link
                    href={`/host?venueId=${selectedVenue.id}`}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    Host Here
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
