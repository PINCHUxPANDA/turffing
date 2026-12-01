import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { addMatchMessage, getMatchDetail } from "@/lib/db";
import { matchMessageSchema } from "@/lib/validators";

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const detail = getMatchDetail(id);
  if (!detail) {
    return NextResponse.json({ error: "Match not found" }, { status: 404 });
  }
  return NextResponse.json({ messages: detail.messages });
}

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to chat in the match lobby" }, { status: 401 });
  }
  const { id } = await context.params;

  try {
    const body = await req.json();
    const parsed = matchMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid message" }, { status: 400 });
    }
    const message = addMatchMessage({ matchId: id, userId: user.id, body: parsed.data.body });
    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to send message" },
      { status: 400 }
    );
  }
}
