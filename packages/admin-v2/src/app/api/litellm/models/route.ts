import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/require-auth";

export async function GET(req: NextRequest) {
  const unauthorized = await requireAuth(req);
  if (unauthorized) return unauthorized;

  const baseUrl = process.env.LITELLM_BASE_URL || "http://localhost:4000";
  const apiKey = process.env.LITELLM_API_KEY || "";

  try {
    const res = await fetch(`${baseUrl}/model/info`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      return NextResponse.json({ error: `LiteLLM returned ${res.status}` }, { status: res.status });
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Failed to reach LiteLLM" }, { status: 503 });
  }
}
