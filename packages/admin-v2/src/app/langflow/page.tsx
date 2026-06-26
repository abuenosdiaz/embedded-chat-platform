"use client";

import { useEffect, useState } from "react";

type Flow = {
  id: string;
  name: string;
  description: string;
  updated_at: string;
};

export default function LangFlowPage() {
  const [flows, setFlows] = useState<Flow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchFlows() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/langflow/flows");
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to load flows");
      } else {
        setFlows(Array.isArray(json) ? json : []);
      }
    } catch {
      setError("Failed to reach LangFlow");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchFlows();
  }, []);

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-900">LangFlow</h2>
        <button
          onClick={fetchFlows}
          disabled={loading}
          className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-700 disabled:opacity-50"
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {loading && <p className="text-slate-500">Loading flows...</p>}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-5 py-4 text-sm">
          {error}
        </div>
      )}

      {!loading && !error && flows.length === 0 && (
        <p className="text-slate-500">No flows found.</p>
      )}

      {!loading && !error && flows.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-5 py-3 font-semibold text-slate-600">Name</th>
                <th className="text-left px-5 py-3 font-semibold text-slate-600">Description</th>
                <th className="text-left px-5 py-3 font-semibold text-slate-600">Updated</th>
              </tr>
            </thead>
            <tbody>
              {flows.map((flow, i) => (
                <tr key={flow.id} className={i % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                  <td className="px-5 py-3 font-medium text-slate-800">{flow.name}</td>
                  <td className="px-5 py-3 text-slate-500">{flow.description || "—"}</td>
                  <td className="px-5 py-3 text-slate-500">
                    {flow.updated_at ? new Date(flow.updated_at).toLocaleDateString() : "—"}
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
