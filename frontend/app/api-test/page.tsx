
"use client";

import { useEffect, useState } from "react";
import { getApiHealth, type ApiHealth } from "../../lib/api";

export default function ApiTestPage() {
  const [health, setHealth] = useState<ApiHealth | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function checkConnection() {
      try {
        const result = await getApiHealth();
        setHealth(result);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Connection failed"
        );
      } finally {
        setLoading(false);
      }
    }

    checkConnection();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-widest text-teal-700">
          ASTRA System Test
        </p>

        <h1 className="mt-3 text-3xl font-bold text-[#18384b]">
          Backend Connection
        </h1>

        <p className="mt-3 text-slate-600">
          Testing communication between the ASTRA frontend and backend.
        </p>

        {loading ? (
          <p className="mt-8 text-slate-600">
            Checking backend connection...
          </p>
        ) : health ? (
          <div className="mt-8 rounded-xl bg-emerald-50 p-6">
            <h2 className="text-xl font-bold text-emerald-800">
              Backend Connected
            </h2>
            <p className="mt-3 text-emerald-700">
              Status: {health.status}
            </p>
            <p className="text-emerald-700">
              Service: {health.service}
            </p>
            <p className="text-emerald-700">
              Version: {health.version}
            </p>
          </div>
        ) : (
          <div className="mt-8 rounded-xl bg-red-50 p-6">
            <h2 className="text-xl font-bold text-red-800">
              Backend Connection Failed
            </h2>
            <p className="mt-3 text-red-700">{error}</p>
          </div>
        )}
      </div>
    </main>
  );
}
