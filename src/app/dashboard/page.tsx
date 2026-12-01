import React from "react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { listMatches, listUserBookings, listUserInvites } from "@/lib/db";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
          <h1 className="text-2xl font-black text-slate-900">Sign in to access your Turffing Dashboard</h1>
          <p className="mt-2 text-sm text-slate-600">
            View your turf booking passes, manage hosted matches, respond to teammate invites, and update your player passport.
          </p>
          <Link
            href="/auth"
            className="mt-6 inline-flex rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
          >
            Sign In or Use Demo Account
          </Link>
        </div>
      </div>
    );
  }

  const bookings = listUserBookings(user.id);
  const allMatches = listMatches({ userId: user.id });
  const myMatches = allMatches.filter((m) => m.hostId === user.id || m.userStatus !== null);
  const invites = listUserInvites(user.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">Player Hub</span>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900">
          Welcome back, {user.name.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Your booking QR passes, active match lobbies, teammate invites, and athletic passport.
        </p>
      </div>

      <DashboardClient
        initialUser={user}
        initialBookings={bookings}
        myMatches={myMatches}
        initialInvites={invites}
      />
    </div>
  );
}
