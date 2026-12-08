import { NextResponse } from "next/server";
import { createContactSubmission } from "@/lib/db";
import { contactSubmissionSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Please check your contact details" },
        { status: 400 }
      );
    }

    const submission = createContactSubmission(parsed.data);
    return NextResponse.json({ submission }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not send message" },
      { status: 500 }
    );
  }
}
