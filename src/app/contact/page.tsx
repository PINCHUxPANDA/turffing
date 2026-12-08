import React from "react";
import { getSelectedCity } from "@/lib/city";
import { ContactClient } from "@/components/ContactClient";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const city = await getSelectedCity();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-6">
      <div>
        <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">Contact Us</span>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900">
          Connect with the Turffing Team
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Questions about turf onboarding, slot bookings, or community matches? Reach Chaitanya Rawat directly or send an inquiry below.
        </p>
      </div>

      <ContactClient initialCity={city !== "ALL" ? city : "Bengaluru"} />
    </div>
  );
}
