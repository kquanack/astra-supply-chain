
"use client";
import DashboardSidebar from "../../../components/layout/dashboard-sidebar";
import { useState } from "react";

const alertData = [
  {
    id: "ALT-001",
    shipment: "AST-1003",
    category: "Delay Risk",
    severity: "High",
    title: "Potential shipment delay",
    description:
      "This is a demonstration alert. A shipment delay risk would need to be verified against carrier updates.",
    action: "Check the latest carrier status and revised arrival estimate.",
    date: "08 Dec 2026",
  },
  {
    id: "ALT-002",
    shipment: "AST-1001",
    category: "Weather",
    severity: "Medium",
    title: "Weather monitoring required",
    description:
      "Weather data is not connected yet. This example demonstrates how a route weather alert will appear.",
    action: "Review route weather conditions when a verified data source is connected.",
    date: "08 Dec 2026",
  },
  {
    id: "ALT-003",
    shipment: "AST-1001",
    category: "Documentation",
    severity: "Medium",
    title: "Review export documents",
    description:
      "A document checklist review is recommended for this demonstration shipment.",
    action: "Check the commercial invoice, packing list, and applicable certificates.",
    date: "07 Dec 2026",
  },
  {
    id: "ALT-004",
    shipment: "AST-1002",
    category: "Tracking",
    severity: "Low",
    title: "Tracking confirmation pending",
    description:
      "This example represents a shipment awaiting a verified tracking milestone.",
    action: "Confirm the latest update with the carrier or freight forwarder.",
    date: "07 Dec 2026",
  },
];

export default function AlertsPage() {
  const [category, setCategory] = useState("All");
  const [severity, setSeverity] = useState("All");

  const filteredAlerts = alertData.filter((alert) => {
    const matchesCategory =
      category === "All" || alert.category === category;

    const matchesSeverity =
      severity === "All" || alert.severity === severity;

    return matchesCategory && matchesSeverity;
  });

  return (
    <main className="min-h-screen bg-[#f3f7fa] text-[#18384b]">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <DashboardSidebar active="alerts" />

        {/* Main content */}
        <section className="min-w-0 flex-1">

          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5 md:px-8">
            <div>
              <p className="text-sm text-slate-500">Customer workspace</p>
              <h1 className="text-xl font-bold">Risk and Alerts Centre</h1>
            </div>

            <span className="rounded-full bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
              DEMO DATA
            </span>
          </header>

          <div className="space-y-7 p-5 md:p-8">

            {/* Page heading */}
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-teal-700">
                Operational intelligence
              </p>
              <h2 className="mt-2 text-3xl font-bold md:text-4xl">
                Risk and alerts
              </h2>
              <p className="mt-2 max-w-2xl text-slate-500">
                Identify potential operational issues, understand why they
                matter, and review the recommended next action.
              </p>
            </div>

            {/* Summary cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Total alerts</p>
                <p className="mt-3 text-3xl font-bold">04</p>
              </div>

              <div className="rounded-2xl border border-red-100 bg-white p-5">
                <p className="text-sm text-slate-500">High severity</p>
                <p className="mt-3 text-3xl font-bold text-red-700">01</p>
              </div>

              <div className="rounded-2xl border border-amber-100 bg-white p-5">
                <p className="text-sm text-slate-500">Medium severity</p>
                <p className="mt-3 text-3xl font-bold text-amber-700">02</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Low severity</p>
                <p className="mt-3 text-3xl font-bold text-slate-700">01</p>
              </div>
            </div>

            {/* Filters */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-bold">Filter alerts</h3>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="category" className="mb-2 block text-sm font-medium text-slate-600">
                    Alert category
                  </label>
                  <select
                    id="category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-teal-700"
                  >
                    <option value="All">All categories</option>
                    <option value="Delay Risk">Delay Risk</option>
                    <option value="Weather">Weather</option>
                    <option value="Documentation">Documentation</option>
                    <option value="Tracking">Tracking</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="severity" className="mb-2 block text-sm font-medium text-slate-600">
                    Severity level
                  </label>
                  <select
                    id="severity"
                    value={severity}
                    onChange={(event) => setSeverity(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-teal-700"
                  >
                    <option value="All">All severity levels</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <button
                onClick={() => {
                  setCategory("All");
                  setSeverity("All");
                }}
                className="mt-4 text-sm font-semibold text-teal-800 hover:underline"
              >
                Clear filters
              </button>
            </section>

            {/* Alert records */}
            <section>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-xl font-bold">Alert records</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {filteredAlerts.length} alerts found
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {filteredAlerts.map((alert) => (
                  <article
                    key={alert.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold uppercase tracking-wide text-slate-400">
                            {alert.id}
                          </span>

                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                            {alert.category}
                          </span>
                        </div>

                        <h4 className="mt-3 text-lg font-bold">
                          {alert.title}
                        </h4>

                        <p className="mt-1 text-sm text-slate-500">
                          Shipment: {alert.shipment}
                        </p>
                      </div>

                      <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        alert.severity === "High"
                          ? "bg-red-50 text-red-700"
                          : alert.severity === "Medium"
                          ? "bg-amber-50 text-amber-800"
                          : "bg-slate-100 text-slate-700"
                      }`}>
                        {alert.severity} severity
                      </span>
                    </div>

                    <p className="mt-4 leading-7 text-slate-600">
                      {alert.description}
                    </p>

                    <div className="mt-5 rounded-xl bg-[#f3f7fa] p-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-teal-800">
                        Recommended action
                      </p>
                      <p className="mt-2 text-sm leading-6 text-slate-700">
                        {alert.action}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
                      <span>Recorded: {alert.date}</span>
                      <span>Demonstration record · Not a live alert</span>
                    </div>
                  </article>
                ))}

                {filteredAlerts.length === 0 && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500">
                    No alerts match the selected filters.
                  </div>
                )}
              </div>
            </section>

            <p className="text-center text-xs text-slate-400">
              ASTRA preview environment · All alerts and recommendations are
              illustrative. Verified weather, carrier, and operational feeds
              are not connected yet.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
