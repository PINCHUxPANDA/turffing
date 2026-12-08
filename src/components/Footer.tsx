import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-lime-300 font-black">
              T
            </span>
            <span className="text-lg font-bold text-white">Turffing</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Find local pickup games, book verified sports turfs, organize free public ground runs, and build your neighborhood squad.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-bold tracking-wider text-slate-400 uppercase">Play</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/explore" className="hover:text-white">Explore Local Games</Link></li>
            <li><Link href="/matches" className="hover:text-white">Open Pickup Matches</Link></li>
            <li><Link href="/venues" className="hover:text-white">Turfs & Public Grounds</Link></li>
            <li><Link href="/host" className="hover:text-white">Host a Match</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold tracking-wider text-slate-400 uppercase">Community</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/players" className="hover:text-white">Find Teammates</Link></li>
            <li><Link href="/players?tab=squads" className="hover:text-white">Neighborhood Squads</Link></li>
            <li><Link href="/dashboard" className="hover:text-white">My Booking Passes</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold tracking-wider text-slate-400 uppercase">Venue Partners & Contact</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/partner" className="hover:text-white">Partner Slot Manager</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact Us</Link></li>
          </ul>
          <div className="mt-4 space-y-1 text-xs text-slate-400">
            <p className="font-semibold text-slate-200">Chaitanya Rawat</p>
            <p>
              Phone:{" "}
              <a href="tel:7011296378" className="text-lime-300 hover:underline">
                7011296378
              </a>
            </p>
            <p>
              Email:{" "}
              <a href="mailto:chaitanyarawat2006@gmail.com" className="text-lime-300 hover:underline">
                chaitanyarawat2006@gmail.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
