import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const PROMPT_COMPONENT_ID = "Prompt-8ax1V";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { message } = await req.json();

  const widget = await prisma.widgetConfig.findUnique({ where: { id } });
  if (!widget) {
    return NextResponse.json({ error: "widget not found" }, { status: 404, headers: corsHeaders });
  }

  const template = `${widget.systemPrompt}\n\nUser: {message}`;
  const wantsStream = widget.streaming;

  const langflowBaseUrl = process.env.LANGFLOW_BASE_URL || "http://localhost:7860";
  const lfUrl = `${langflowBaseUrl}/api/v1/run/${widget.langflowId}${wantsStream ? "?stream=true" : ""}`;

  const lfRes = await fetch(lfUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.LANGFLOW_API_KEY ?? "",
    },
    body: JSON.stringify({
      input_value: message,
      input_type: "chat",
      output_type: "chat",
      tweaks: {
        [PROMPT_COMPONENT_ID]: { template },
      },
    }),
  });

  if (!lfRes.ok) {
    const text = await lfRes.text();
    return NextResponse.json(
      { error: "langflow error", detail: text },
      { status: 502, headers: corsHeaders }
    );
  }

  if (!wantsStream) {
    const data = await lfRes.json();
    const replyText = data?.outputs?.[0]?.outputs?.[0]?.results?.message?.text ?? "";
    return NextResponse.json({ reply: replyText }, { headers: corsHeaders });
  }

  const stream = new ReadableStream({
    async start(controller) {
      const reader = lfRes.body!.getReader();
      const decoder = new TextDecoder();
      const encoder = new TextEncoder();
      let buf = "";

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          let nl: number;
          while ((nl = buf.indexOf("\n")) !== -1) {
            const line = buf.slice(0, nl).trim();
            buf = buf.slice(nl + 1);
            if (!line) continue;
            try {
              const obj = JSON.parse(line);
              if (obj.event === "token") {
                const chunk = obj.data?.chunk ?? "";
                if (chunk) controller.enqueue(encoder.encode(chunk));
              }
            } catch {
              // ignore malformed line
            }
          }
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      ...corsHeaders,
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
