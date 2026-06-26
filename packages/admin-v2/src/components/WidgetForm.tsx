"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Widget = {
  id: string;
  botName: string;
  welcomeMsg: string;
  themeJson: { primary?: string; background?: string; text?: string };
  streaming: boolean;
  langflowId: string;
  systemPrompt: string;
};

export function WidgetForm({ initial, mode }: { initial: Widget; mode: "create" | "edit" }) {
  const router = useRouter();
  const [w, setW] = useState<Widget>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [embedOpen, setEmbedOpen] = useState(false);

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(mode === "create" ? "/api/widgets" : `/api/widgets/${w.id}`, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(w),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Save failed");
      }
      router.push("/widgets");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!confirm(`Delete widget "${w.id}"?`)) return;
    await fetch(`/api/widgets/${w.id}`, { method: "DELETE" });
    router.push("/widgets");
    router.refresh();
  }

  const embedScript = `<script>
  window.chatWidgetId = "${w.id}";
  window.chatWidgetApiBase = "http://localhost:3019";
</script>
<script src="http://localhost:5173/chatWidget.js" async></script>`;

  return (
    <div className="max-w-3xl space-y-6">
      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded text-sm">
          {error}
        </div>
      )}

      <Field label="ID" hint="URL-safe identifier (e.g. cbr-prod). Cannot be changed after creation.">
        <input
          className={inputCls}
          value={w.id}
          disabled={mode === "edit"}
          onChange={(e) => setW({ ...w, id: e.target.value })}
        />
      </Field>

      <Field label="Bot Name">
        <input
          className={inputCls}
          value={w.botName}
          onChange={(e) => setW({ ...w, botName: e.target.value })}
        />
      </Field>

      <Field label="Welcome Message">
        <input
          className={inputCls}
          value={w.welcomeMsg}
          onChange={(e) => setW({ ...w, welcomeMsg: e.target.value })}
        />
      </Field>

      <Field label="LangFlow Flow ID" hint="The flow this widget calls. Find it in the LangFlow URL.">
        <input
          className={inputCls + " font-mono"}
          value={w.langflowId}
          onChange={(e) => setW({ ...w, langflowId: e.target.value })}
        />
      </Field>

      <Field label="System Prompt" hint="Saved here AND pushed to the LangFlow flow on save.">
        <textarea
          className={inputCls + " min-h-32 font-mono text-xs"}
          value={w.systemPrompt}
          onChange={(e) => setW({ ...w, systemPrompt: e.target.value })}
        />
      </Field>

      <Field label="Streaming">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={w.streaming}
            onChange={(e) => setW({ ...w, streaming: e.target.checked })}
          />
          <span className="text-sm">Enable token-by-token streaming</span>
        </label>
      </Field>

      <div className="grid grid-cols-3 gap-3">
        <ColorField
          label="Primary"
          value={w.themeJson.primary ?? "#cc0000"}
          onChange={(v) => setW({ ...w, themeJson: { ...w.themeJson, primary: v } })}
        />
        <ColorField
          label="Background"
          value={w.themeJson.background ?? "#ffffff"}
          onChange={(v) => setW({ ...w, themeJson: { ...w.themeJson, background: v } })}
        />
        <ColorField
          label="Text"
          value={w.themeJson.text ?? "#212121"}
          onChange={(v) => setW({ ...w, themeJson: { ...w.themeJson, text: v } })}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <button
          onClick={save}
          disabled={saving}
          className="px-4 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save"}
        </button>
        {mode === "edit" && (
          <>
            <button
              onClick={() => setEmbedOpen(!embedOpen)}
              className="px-4 py-2 border border-slate-300 rounded font-medium hover:bg-slate-50"
            >
              {embedOpen ? "Hide" : "Show"} embed script
            </button>
            <button
              onClick={remove}
              className="ml-auto px-4 py-2 text-red-600 hover:bg-red-50 rounded font-medium"
            >
              Delete
            </button>
          </>
        )}
      </div>

      {embedOpen && (
        <div className="space-y-2">
          <label className="text-sm font-medium">Paste this onto any web page:</label>
          <pre className="p-3 bg-slate-900 text-slate-100 rounded text-xs overflow-x-auto">
            {embedScript}
          </pre>
        </div>
      )}
    </div>
  );
}

const inputCls =
  "w-full px-3 py-2 border border-slate-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
      {children}
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-medium text-slate-600">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-10 h-9 rounded border border-slate-300 cursor-pointer"
        />
        <input
          className={inputCls + " font-mono text-xs"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  );
}
