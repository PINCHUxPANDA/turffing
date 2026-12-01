import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { addVenueReview, getVenueByIdOrSlug } from "@/lib/db";
import { createReviewSchema } from "@/lib/validators";

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to submit a review" }, { status: 401 });
  }
  const { id } = await context.params;
  const venue = getVenueByIdOrSlug(id);
  if (!venue) {
    return NextResponse.json({ error: "Venue not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = createReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid review" }, { status: 400 });
    }

    const review = addVenueReview({
      venueId: venue.id,
      userId: user.id,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    });
    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to submit review" },
      { status: 500 }
    );
  }
}
