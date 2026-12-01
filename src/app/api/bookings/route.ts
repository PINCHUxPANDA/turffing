import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createBooking, listOwnerBookings, listUserBookings } from "@/lib/db";
import { createBookingSchema } from "@/lib/validators";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope");
  if (scope === "owner" && (user.role === "VENUE_OWNER" || user.role === "ADMIN")) {
    return NextResponse.json({ bookings: listOwnerBookings(user.id) });
  }
  return NextResponse.json({ bookings: listUserBookings(user.id) });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to book a slot" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid booking details" }, { status: 400 });
    }

    const booking = createBooking({
      venueId: parsed.data.venueId,
      userId: user.id,
      date: parsed.data.date,
      startHour: parsed.data.startHour,
      durationHours: parsed.data.durationHours,
      sport: parsed.data.sport,
      notes: parsed.data.notes,
    });
    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Booking failed";
    const status = message.includes("already booked") || message.includes("blocked") ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
