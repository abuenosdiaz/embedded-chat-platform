import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/require-auth";

export async function GET(req: NextRequest) {
  const unauthorized = await requireAuth(req);
  if (unauthorized) return unauthorized;

  const baseUrl = process.env.LANGFLOW_BASE_URL || "http://localhost:7860";
  const apiKey = process.env.LANGFLOW_API_KEY || "";

  try {
    const res = await fetch(`${baseUrl}/api/v1/flows/`, {
      headers: apiKey ? { "x-api-key": apiKey } : {},
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      return NextResponse.json({ error: `LangFlow returned ${res.status}` }, { status: res.status });
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Failed to reach LangFlow" }, { status: 503 });
  }
}
