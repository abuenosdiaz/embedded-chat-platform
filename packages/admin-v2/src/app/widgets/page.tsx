import Link from "next/link";
import { db } from "@/lib/db";

type WidgetRow = {
  id: string;
  botName: string;
  welcomeMsg: string;
  themeJson: Record<string, string>;
  streaming: boolean;
  langflowId: string;
  systemPrompt: string;
  createdAt: Date;
  updatedAt: Date;
};

export const dynamic = "force-dynamic";

export default async function WidgetsPage() {
  const widgets = await db<WidgetRow[]>`SELECT * FROM "WidgetConfig" ORDER BY "updatedAt" DESC`;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Widgets</h1>
        <Link
          href="/widgets/new"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          + New Widget
        </Link>
      </div>

      {widgets.length === 0 ? (
        <p className="text-slate-500">No widgets yet. Create one to get started.</p>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 text-left text-sm text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Bot Name</th>
                <th className="px-4 py-3 font-medium">Streaming</th>
                <th className="px-4 py-3 font-medium">Updated</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {widgets.map((w) => (
                <tr key={w.id} className="border-t">
                  <td className="px-4 py-3 font-mono">{w.id}</td>
                  <td className="px-4 py-3">{w.botName}</td>
                  <td className="px-4 py-3">{w.streaming ? "yes" : "no"}</td>
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(w.updatedAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/widgets/${w.id}`}
                      className="text-blue-600 font-medium hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
