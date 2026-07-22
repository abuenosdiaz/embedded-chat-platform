import { notFound } from "next/navigation";
import { WidgetForm } from "@/components/WidgetForm";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function EditWidgetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [widget] = await db`SELECT * FROM "WidgetConfig" WHERE "id" = ${id}`;
  if (!widget) notFound();

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Edit Widget</h1>
      <WidgetForm
        mode="edit"
        initial={{
          id: widget.id,
          botName: widget.botName,
          welcomeMsg: widget.welcomeMsg,
          themeJson: (widget.themeJson as Record<string, string>) ?? {},
          streaming: widget.streaming,
          langflowId: widget.langflowId,
          systemPrompt: widget.systemPrompt,
        }}
      />
    </div>
  );
}
