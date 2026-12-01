import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { joinOrLeaveOrCheckInMatch } from "@/lib/db";
import { joinMatchSchema } from "@/lib/validators";

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to join or manage your match spot" }, { status: 401 });
  }
  const { id } = await context.params;

  try {
    const body = await req.json();
    const parsed = joinMatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid action" }, { status: 400 });
    }

    const result = joinOrLeaveOrCheckInMatch({
      matchId: id,
      userId: user.id,
      action: parsed.data.action,
      position: parsed.data.position,
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update match participation" },
      { status: 400 }
    );
  }
}
