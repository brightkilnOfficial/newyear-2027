import { NextResponse } from "next/server";
import {
  SurpriseError,
  createSurprise,
  validateCreateInput,
} from "@/lib/surprise/service";

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = validateCreateInput(raw);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.message }, { status: 400 });
  }

  try {
    const result = await createSurprise(parsed.value);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const status = error instanceof SurpriseError ? error.status : 500;
    const message =
      status < 500 && error instanceof Error
        ? error.message
        : "We couldn't create your surprise. Please try again.";
    return NextResponse.json({ error: message }, { status });
  }
}
