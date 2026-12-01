import React from "react";
import { getCurrentUser } from "@/lib/auth";
import { listOwnerBookings, listOwnerVenues } from "@/lib/db";
import { PartnerClient } from "@/components/PartnerClient";

export const dynamic = "force-dynamic";

export default async function PartnerPage() {
  const user = await getCurrentUser();
  const isOwner = user && (user.role === "VENUE_OWNER" || user.role === "ADMIN");
  const venues = isOwner ? listOwnerVenues(user.id) : [];
  const bookings = isOwner ? listOwnerBookings(user.id) : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">Turf Operators</span>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900">
          Venue Partner Management Console
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Control hourly slot availability, track booking revenue, and publish new turfs to local athletes.
        </p>
      </div>

      <PartnerClient initialVenues={venues} initialBookings={bookings} />
    </div>
  );
}
