import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, MapPin, Ruler, ShieldCheck, Star, Users } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getVenueByIdOrSlug, getVenueSlotsForDate, listMatches, listVenueReviews } from "@/lib/db";
import { formatCurrency, formatHour, getTodayIsoDate } from "@/lib/domain";
import { SlotBookingGrid } from "@/components/SlotBookingGrid";
import { VenueReviewsClient } from "@/components/VenueReviewsClient";
import { MatchCard } from "@/components/MatchCard";

export const dynamic = "force-dynamic";

export default async function VenueDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const venue = getVenueByIdOrSlug(slug);
  if (!venue) notFound();

  const user = await getCurrentUser();
  const today = getTodayIsoDate();
  const slots = getVenueSlotsForDate(venue.id, today, user?.id);
  const reviews = listVenueReviews(venue.id);
  const venueMatches = listMatches({ userId: user?.id }).filter((m) => m.venueId === venue.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      <Link
        href="/venues"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Venues
      </Link>

      {/* Hero Info Card */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-emerald-900 p-6 text-white shadow-md sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-lime-400 px-3 py-1 text-xs font-black text-slate-950 uppercase">
                {venue.kind === "PUBLIC_GROUND" ? "Free Public Ground" : "Verified Turf"}
              </span>
              {venue.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-emerald-100">
                  <ShieldCheck className="h-3.5 w-3.5 text-lime-300" /> Turffing Checked
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-black/30 px-3 py-1 text-xs font-bold text-amber-300">
                <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" /> {venue.rating.toFixed(1)} ({venue.reviewCount} reviews)
              </span>
            </div>

            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{venue.name}</h1>
            <p className="flex items-center gap-1.5 text-sm text-emerald-100">
              <MapPin className="h-4 w-4 text-lime-300" />
              {venue.address}, {venue.neighborhood}, {venue.city}
            </p>
            <p className="max-w-2xl text-sm text-emerald-100/90">{venue.description}</p>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-xs lg:min-w-[270px]">
            <div className="text-xs font-bold text-emerald-200 uppercase">Hourly Pricing</div>
            <div className="mt-1 text-3xl font-black text-lime-300">
              {venue.kind === "PUBLIC_GROUND" ? "Free" : `${formatCurrency(venue.hourlyRate)}/hr`}
            </div>
            {venue.kind === "TURF" && (
              <p className="mt-1 text-xs text-emerald-100">
                Peak floodlight rate: <strong>{formatCurrency(venue.peakHourlyRate)}/hr</strong>
              </p>
            )}
            <Link
              href={`/host?venueId=${venue.id}`}
              className="mt-4 block w-full rounded-xl bg-lime-400 py-2.5 text-center text-xs font-extrabold text-slate-950 hover:bg-lime-300"
            >
              Host a Match at This Venue
            </Link>
          </div>
        </div>

        <div className="mt-6 grid gap-3 border-t border-white/15 pt-5 sm:grid-cols-4 text-xs">
          <div className="flex items-center gap-2">
            <Ruler className="h-4 w-4 text-lime-300" />
            <div>
              <div className="text-emerald-200">Dimensions</div>
              <div className="font-bold">{venue.dimensions}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-lime-300" />
            <div>
              <div className="text-emerald-200">Capacity</div>
              <div className="font-bold">Up to {venue.capacity} players</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-lime-300" />
            <div>
              <div className="text-emerald-200">Operating Hours</div>
              <div className="font-bold">
                {formatHour(venue.openHour)} – {formatHour(venue.closeHour)}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-lime-300" />
            <div>
              <div className="text-emerald-200">Surface</div>
              <div className="font-bold truncate max-w-[180px]">{venue.surface}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Amenities */}
      <div className="flex flex-wrap gap-2">
        {venue.amenities.map((a) => (
          <span
            key={a}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            {a}
          </span>
        ))}
      </div>

      {/* Real-time Slot Matrix */}
      <SlotBookingGrid venue={venue} initialDate={today} initialSlots={slots} />

      {/* Open Matches at Venue */}
      {venueMatches.length > 0 && (
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Upcoming Open Matches Here ({venueMatches.length})
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {venueMatches.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
        </div>
      )}

      {/* Reviews */}
      <VenueReviewsClient venueId={venue.id} initialReviews={reviews} />
    </div>
  );
}
