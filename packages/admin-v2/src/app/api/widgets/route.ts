import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/require-auth";

export async function GET(req: NextRequest) {
  const unauthorized = await requireAuth(req);
  if (unauthorized) return unauthorized;

  const widgets = await prisma.widgetConfig.findMany({
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json(widgets);
}

export async function POST(req: NextRequest) {
  const unauthorized = await requireAuth(req);
  if (unauthorized) return unauthorized;

  const body = await req.json();
  const widget = await prisma.widgetConfig.create({
    data: {
      id: body.id,
      botName: body.botName,
      welcomeMsg: body.welcomeMsg,
      themeJson: body.themeJson ?? {},
      streaming: body.streaming ?? true,
      langflowId: body.langflowId,
      systemPrompt: body.systemPrompt,
    },
  });
  return NextResponse.json(widget, { status: 201 });
}
