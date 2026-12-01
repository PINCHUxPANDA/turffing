import React from "react";
import { getSelectedCity } from "@/lib/city";
import { listVenues } from "@/lib/db";
import { HostMatchWizard } from "@/components/HostMatchWizard";

export const dynamic = "force-dynamic";

export default async function HostPage({
  searchParams,
}: {
  searchParams: Promise<{
    venueId?: string;
    bookingId?: string;
    date?: string;
    startHour?: string;
    duration?: string;
  }>;
}) {
  const sp = await searchParams;
  const selectedCity = await getSelectedCity();
  const venues = listVenues();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">Host a Game</span>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900">
          Create a Match & Build Your Roster
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Lock a turf slot with automatic cost-splitting or organize a free pickup match on a local public ground.
        </p>
      </div>

      <HostMatchWizard
        venues={venues}
        initialCity={selectedCity}
        presetVenueId={sp.venueId}
        presetBookingId={sp.bookingId}
        presetDate={sp.date}
        presetStartHour={sp.startHour ? Number(sp.startHour) : undefined}
        presetDuration={sp.duration ? Number(sp.duration) : undefined}
      />
    </div>
  );
}
