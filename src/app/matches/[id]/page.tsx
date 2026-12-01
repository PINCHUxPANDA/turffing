import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getMatchDetail } from "@/lib/db";
import { MatchLobbyClient } from "@/components/MatchLobbyClient";

export const dynamic = "force-dynamic";

export default async function MatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  const detail = getMatchDetail(id, user?.id);
  if (!detail) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-5">
      <Link
        href="/matches"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" /> All Pickup Matches
      </Link>
      <MatchLobbyClient
        initialMatch={detail.match}
        venue={detail.venue}
        initialParticipants={detail.participants}
        initialMessages={detail.messages}
      />
    </div>
  );
}
