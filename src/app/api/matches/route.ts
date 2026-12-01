import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createMatch, listMatches } from "@/lib/db";
import { createMatchSchema } from "@/lib/validators";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  const { searchParams } = new URL(req.url);
  const matches = listMatches({
    sport: searchParams.get("sport") ?? undefined,
    skillLevel: searchParams.get("skillLevel") ?? undefined,
    venueKind: searchParams.get("venueKind") ?? undefined,
    city: searchParams.get("city") ?? undefined,
    date: searchParams.get("date") ?? undefined,
    q: searchParams.get("q") ?? undefined,
    onlyOpen: searchParams.get("onlyOpen") === "1",
    userId: user?.id,
  });
  return NextResponse.json({ matches });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to host a match" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createMatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid match payload" }, { status: 400 });
    }

    const match = createMatch({
      title: parsed.data.title,
      sport: parsed.data.sport,
      format: parsed.data.format,
      venueId: parsed.data.venueId,
      bookingId: parsed.data.bookingId,
      hostId: user.id,
      date: parsed.data.date,
      startHour: parsed.data.startHour,
      durationHours: parsed.data.durationHours,
      maxPlayers: parsed.data.maxPlayers,
      costPerPlayer: parsed.data.costPerPlayer,
      skillLevel: parsed.data.skillLevel,
      visibility: parsed.data.visibility,
      description: parsed.data.description,
      bookSlotNow: parsed.data.bookSlotNow,
    });
    return NextResponse.json({ match }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to host match";
    const status = message.includes("already booked") || message.includes("blocked") ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
