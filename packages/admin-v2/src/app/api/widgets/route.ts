import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth/require-auth";

export async function GET(req: NextRequest) {
  const unauthorized = await requireAuth(req);
  if (unauthorized) return unauthorized;

  const widgets = await db`SELECT * FROM "WidgetConfig" ORDER BY "updatedAt" DESC`;
  return NextResponse.json(widgets);
}

export async function POST(req: NextRequest) {
  const unauthorized = await requireAuth(req);
  if (unauthorized) return unauthorized;

  const body = await req.json();
  const [widget] = await db`
    INSERT INTO "WidgetConfig" ("id", "botName", "welcomeMsg", "themeJson", "streaming", "langflowId", "systemPrompt", "updatedAt")
    VALUES (${body.id}, ${body.botName}, ${body.welcomeMsg}, ${body.themeJson ?? {}}, ${body.streaming ?? true}, ${body.langflowId}, ${body.systemPrompt}, NOW())
    RETURNING *
  `;
  return NextResponse.json(widget, { status: 201 });
}
