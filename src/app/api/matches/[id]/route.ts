import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { cancelMatch, getMatchDetail, toggleChecklistClaim } from "@/lib/db";

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  const { id } = await context.params;
  const detail = getMatchDetail(id, user?.id);
  if (!detail) {
    return NextResponse.json({ error: "Match not found" }, { status: 404 });
  }
  return NextResponse.json(detail);
}

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const { id } = await context.params;

  try {
    const body = (await req.json()) as { action?: string; itemId?: string };
    if (body.action === "TOGGLE_CHECKLIST" && body.itemId) {
      const checklist = toggleChecklistClaim(id, body.itemId, user.name);
      return NextResponse.json({ checklist });
    }
    if (body.action === "CANCEL") {
      cancelMatch(id, user.id);
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update match" },
      { status: 400 }
    );
  }
}
