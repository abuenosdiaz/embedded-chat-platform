"use client";

import { useEffect, useState } from "react";

type ServiceStatus = {
  name: string;
  status: "up" | "down";
  statusCode: number | null;
  responseTime: number;
};

type HealthData = {
  services: ServiceStatus[];
  checkedAt: string;
};

export default function HealthPage() {
  const [data, setData] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchHealth() {
    setLoading(true);
    const res = await fetch("/api/health");
    const json = await res.json();
    setData(json);
    setLoading(false);
  }

  useEffect(() => {
    fetchHealth();
  }, []);

  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Health Check</h2>
          {data && (
            <p className="text-sm text-slate-500 mt-1">
              Last checked: {new Date(data.checkedAt).toLocaleTimeString()}
            </p>
          )}
        </div>
        <button
          onClick={fetchHealth}
          disabled={loading}
          className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-700 disabled:opacity-50"
        >
          {loading ? "Checking..." : "Refresh"}
        </button>
      </div>

      {loading && !data ? (
        <p className="text-slate-500">Checking services...</p>
      ) : (
        <div className="flex flex-col gap-3">
          {data?.services.map((service) => (
            <div
              key={service.name}
              className="flex items-center justify-between bg-white rounded-xl border border-slate-200 px-6 py-4 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    service.status === "up" ? "bg-green-500" : "bg-red-500"
                  }`}
                />
                <span className="text-base font-medium text-slate-800">{service.name}</span>
              </div>
              <div className="flex items-center gap-5 text-sm text-slate-500">
                <span>{service.responseTime}ms</span>
                {service.statusCode && <span>HTTP {service.statusCode}</span>}
                <span
                  className={`font-semibold ${
                    service.status === "up" ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {service.status.toUpperCase()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
