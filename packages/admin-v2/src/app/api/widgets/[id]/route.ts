import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth/require-auth";

type Params = { params: Promise<{ id: string }> };

// Intentionally public: fetched directly by widget-loader.js from third-party pages.
export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const [widget] = await db`SELECT * FROM "WidgetConfig" WHERE "id" = ${id}`;
  if (!widget) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(widget, {
    headers: {
      "Access-Control-Allow-Origin": "*",
    },
  });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const unauthorized = await requireAuth(req);
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const body = await req.json();
  const [widget] = await db`
    UPDATE "WidgetConfig"
    SET "botName" = ${body.botName}, "welcomeMsg" = ${body.welcomeMsg}, "themeJson" = ${body.themeJson},
        "streaming" = ${body.streaming}, "langflowId" = ${body.langflowId}, "systemPrompt" = ${body.systemPrompt},
        "updatedAt" = NOW()
    WHERE "id" = ${id}
    RETURNING *
  `;
  return NextResponse.json(widget);
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const unauthorized = await requireAuth(req);
  if (unauthorized) return unauthorized;

  const { id } = await params;
  await db`DELETE FROM "WidgetConfig" WHERE "id" = ${id}`;
  return new NextResponse(null, { status: 204 });
}
