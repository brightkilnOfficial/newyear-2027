import { NextResponse, connection } from "next/server";
import { createUploadSignature } from "@/lib/cloudinary/config";

export async function GET() {
  await connection();
  try {
    const payload = createUploadSignature();
    return NextResponse.json(payload, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Image upload is not configured on the server yet." },
      { status: 500 },
    );
  }
}
