import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getVenueByIdOrSlug, getVenueSlotsForDate, toggleVenueSlotBlock } from "@/lib/db";
import { getTodayIsoDate } from "@/lib/domain";
import { blockSlotSchema } from "@/lib/validators";

export async function GET(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const venue = getVenueByIdOrSlug(id);
  if (!venue) {
    return NextResponse.json({ error: "Venue not found" }, { status: 404 });
  }

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") || getTodayIsoDate();
  const user = await getCurrentUser();
  const slots = getVenueSlotsForDate(venue.id, date, user?.id);
  return NextResponse.json({ venue, date, slots });
}

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const { id } = await context.params;
  const venue = getVenueByIdOrSlug(id);
  if (!venue) {
    return NextResponse.json({ error: "Venue not found" }, { status: 404 });
  }
  if (venue.ownerId !== user.id && user.role !== "ADMIN") {
    return NextResponse.json({ error: "Only the venue owner can manage slot blocks" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = blockSlotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid slot block payload" }, { status: 400 });
    }

    toggleVenueSlotBlock({
      venueId: venue.id,
      date: parsed.data.date,
      hour: parsed.data.hour,
      action: parsed.data.action,
      reason: parsed.data.reason,
    });
    const slots = getVenueSlotsForDate(venue.id, parsed.data.date, user.id);
    return NextResponse.json({ slots });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update slot" },
      { status: 400 }
    );
  }
}
