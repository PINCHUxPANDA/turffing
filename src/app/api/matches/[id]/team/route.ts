import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { assignMatchTeams } from "@/lib/db";
import { teamAssignSchema } from "@/lib/validators";

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const { id } = await context.params;

  try {
    const body = await req.json();
    const parsed = teamAssignSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid team update" }, { status: 400 });
    }

    const participants = assignMatchTeams({
      matchId: id,
      actorUserId: user.id,
      mode: parsed.data.mode,
      participantId: parsed.data.participantId,
      team: parsed.data.team,
      position: parsed.data.position,
    });
    return NextResponse.json({ participants });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to assign teams";
    return NextResponse.json({ error: message }, { status: message.includes("Only the match host") ? 403 : 400 });
  }
}
