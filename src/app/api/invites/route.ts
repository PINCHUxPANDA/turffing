import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createMatchInvite, listUserInvites, respondToInvite } from "@/lib/db";
import { createInviteSchema, respondInviteSchema } from "@/lib/validators";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  return NextResponse.json({ invites: listUserInvites(user.id) });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to invite teammates" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createInviteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid invite" }, { status: 400 });
    }
    createMatchInvite({
      matchId: parsed.data.matchId,
      senderId: user.id,
      recipientId: parsed.data.recipientId,
      message: parsed.data.message,
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to send invite" },
      { status: 400 }
    );
  }
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = respondInviteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid response" }, { status: 400 });
    }
    respondToInvite(parsed.data.inviteId, user.id, parsed.data.status);
    return NextResponse.json({ invites: listUserInvites(user.id) });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to respond to invite" },
      { status: 400 }
    );
  }
}
