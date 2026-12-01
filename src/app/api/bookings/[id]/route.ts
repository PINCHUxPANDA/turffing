import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { cancelBooking } from "@/lib/db";

export async function PATCH(_req: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    const booking = cancelBooking(id, user.id, user.role);
    return NextResponse.json({ booking });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Cancellation failed";
    const status = message.includes("Unauthorized") ? 403 : message.includes("not found") ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
