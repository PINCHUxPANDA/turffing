import { NextResponse } from "next/server";
import { getVenueByIdOrSlug, listVenueReviews } from "@/lib/db";

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const venue = getVenueByIdOrSlug(id);
  if (!venue) {
    return NextResponse.json({ error: "Venue not found" }, { status: 404 });
  }
  const reviews = listVenueReviews(venue.id);
  return NextResponse.json({ venue, reviews });
}
