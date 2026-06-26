import { WidgetForm } from "@/components/WidgetForm";

export default function NewWidgetPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">New Widget</h1>
      <WidgetForm
        mode="create"
        initial={{
          id: "",
          botName: "",
          welcomeMsg: "How can I help?",
          themeJson: { primary: "#cc0000", background: "#ffffff", text: "#212121" },
          streaming: true,
          langflowId: "",
          systemPrompt: "You are a helpful assistant.",
        }}
      />
    </div>
  );
}
