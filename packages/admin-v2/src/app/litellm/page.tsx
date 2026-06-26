"use client";

import { useEffect, useState } from "react";

type Model = {
  model_name: string;
  model_info: { id: string };
  litellm_params: { model: string };
};

type Key = {
  token: string;
  key_alias: string | null;
  models: string[];
  spend: number;
};

export default function LiteLLMPage() {
  const [models, setModels] = useState<Model[]>([]);
  const [keys, setKeys] = useState<Key[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchData() {
    setLoading(true);
    setError(null);
    try {
      const [modelsRes, keysRes] = await Promise.all([
        fetch("/api/litellm/models"),
        fetch("/api/litellm/keys"),
      ]);

      const modelsJson = await modelsRes.json();
      const keysJson = await keysRes.json();

      if (!modelsRes.ok) {
        setError(modelsJson.error || "Failed to load models");
        return;
      }

      setModels(modelsJson.data ?? []);
      setKeys(keysRes.ok ? (keysJson.keys ?? []) : []);
    } catch {
      setError("Failed to reach LiteLLM");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="p-8 max-w-4xl flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">LiteLLM</h2>
        <button
          onClick={fetchData}
          disabled={loading}
          className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-700 disabled:opacity-50"
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-5 py-4 text-sm">
          {error}
        </div>
      )}

      {!error && (
        <>
          <section>
            <h3 className="text-base font-semibold text-slate-700 mb-3">Models</h3>
            {loading ? (
              <p className="text-slate-500 text-sm">Loading...</p>
            ) : models.length === 0 ? (
              <p className="text-slate-500 text-sm">No models configured.</p>
            ) : (
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="text-left px-5 py-3 font-semibold text-slate-600">Model Name</th>
                      <th className="text-left px-5 py-3 font-semibold text-slate-600">Provider Model</th>
                      <th className="text-left px-5 py-3 font-semibold text-slate-600">ID</th>
                    </tr>
                  </thead>
                  <tbody>
                    {models.map((m, i) => (
                      <tr key={m.model_info.id} className={i % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                        <td className="px-5 py-3 font-medium text-slate-800">{m.model_name}</td>
                        <td className="px-5 py-3 text-slate-500">{m.litellm_params.model}</td>
                        <td className="px-5 py-3 text-slate-400 font-mono text-xs">{m.model_info.id}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section>
            <h3 className="text-base font-semibold text-slate-700 mb-3">Virtual Keys</h3>
            {loading ? (
              <p className="text-slate-500 text-sm">Loading...</p>
            ) : keys.length === 0 ? (
              <p className="text-slate-500 text-sm">No virtual keys found.</p>
            ) : (
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="text-left px-5 py-3 font-semibold text-slate-600">Alias</th>
                      <th className="text-left px-5 py-3 font-semibold text-slate-600">Models</th>
                      <th className="text-left px-5 py-3 font-semibold text-slate-600">Spend</th>
                    </tr>
                  </thead>
                  <tbody>
                    {keys.map((k, i) => (
                      <tr key={k.token} className={i % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                        <td className="px-5 py-3 font-medium text-slate-800">{k.key_alias || "—"}</td>
                        <td className="px-5 py-3 text-slate-500">{k.models.join(", ") || "all"}</td>
                        <td className="px-5 py-3 text-slate-500">${k.spend.toFixed(4)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
