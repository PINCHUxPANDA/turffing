import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createVenue, listVenues } from "@/lib/db";
import { createVenueSchema } from "@/lib/validators";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const venues = listVenues({
    sport: searchParams.get("sport") ?? undefined,
    kind: searchParams.get("kind") ?? undefined,
    city: searchParams.get("city") ?? undefined,
    q: searchParams.get("q") ?? undefined,
    maxRate: searchParams.get("maxRate") ? Number(searchParams.get("maxRate")) : undefined,
  });
  return NextResponse.json({ venues });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (user.role !== "VENUE_OWNER" && user.role !== "ADMIN") {
    return NextResponse.json({ error: "Venue Partner role required to register a venue" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = createVenueSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid venue payload" }, { status: 400 });
    }

    const venue = createVenue(user.id, parsed.data);
    return NextResponse.json({ venue }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create venue" },
      { status: 500 }
    );
  }
}
