
import DashboardSidebar from "../../components/layout/dashboard-sidebar";
import AstraIntelligenceMap from "../../components/maps/astra-intelligence-map";
import Link from "next/link";

export const instant = false;

const metrics = [
  {
    label: "Total shipments",
    value: "24",
    detail: "Across all transport modes",
    icon: "📦",
  },
  {
    label: "In transit",
    value: "18",
    detail: "Currently moving",
    icon: "🚢",
  },
  {
    label: "Active alerts",
    value: "03",
    detail: "Require attention",
    icon: "⚠️",
  },
  {
    label: "On-time delivery",
    value: "92%",
    detail: "Illustrative performance",
    icon: "✓",
  },
];

const shipments = [
  {
    id: "AST-1001",
    route: "Mumbai → Singapore",
    mode: "Marine",
    status: "In transit",
    eta: "12 Dec 2026",
  },
  {
    id: "AST-1002",
    route: "Delhi → Dubai",
    mode: "Air",
    status: "In transit",
    eta: "10 Dec 2026",
  },
  {
    id: "AST-1003",
    route: "Chennai → Rotterdam",
    mode: "Marine",
    status: "Under review",
    eta: "15 Dec 2026",
  },
];

const alerts = [
  {
    type: "Delay risk",
    title: "Shipment AST-1003",
    message: "Illustrative delay-risk alert. Verify carrier updates.",
    color: "border-amber-300 bg-amber-50",
  },
  {
    type: "Weather update",
    title: "Route monitoring",
    message: "Weather information is not connected yet.",
    color: "border-blue-200 bg-blue-50",
  },
  {
    type: "Documentation",
    title: "Shipment AST-1001",
    message: "Review the shipment document checklist.",
    color: "border-teal-200 bg-teal-50",
  },
];

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-[#f3f7fa] text-[#18384b]">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <DashboardSidebar active="overview" />

        {/* Main dashboard */}
        <section className="min-w-0 flex-1">
          {/* Top navigation */}
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5 md:px-8">
            <div>
              <p className="text-sm text-slate-500">Customer workspace</p>
              <h1 className="text-xl font-bold">
                Supply Chain Overview
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <span className="rounded-full bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
                DEMO DATA
              </span>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#18384b] font-bold text-white">
                U
              </div>
            </div>
          </header>

          <div className="space-y-7 p-5 md:p-8">
            {/* Welcome */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-widest text-teal-700">
                  Intelligence dashboard
                </p>

                <h2 className="mt-2 text-3xl font-bold md:text-4xl">
                  Welcome to ASTRA.
                </h2>

                <p className="mt-2 text-slate-500">
                  Your shipments, risks, and operational insights in one place.
                </p>
              </div>

              <Link
                href="/dashboard/shipments"
                className="rounded-xl bg-[#18384b] px-5 py-3 text-sm font-semibold text-white hover:bg-[#24536b]"
              >
                View shipments →
              </Link>
            </div>

            {/* Metrics */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {metrics.map((metric) => (
                <article
                  key={metric.label}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">
                      {metric.label}
                    </p>

                    <span className="text-xl">{metric.icon}</span>
                  </div>

                  <p className="mt-4 text-3xl font-bold">
                    {metric.value}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    {metric.detail}
                  </p>
                </article>
              ))}
            </div>

            {/* ASTRA Multilayered Intelligence Map */}
            <AstraIntelligenceMap />

            {/* Risk and alerts */}
            <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold">
                      Risk and alerts
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Operational attention centre
                    </p>
                  </div>

                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                    03
                  </span>
                </div>

                <div className="mt-6 space-y-4">
                  {alerts.map((alert) => (
                    <article
                      key={alert.title}
                      className={`rounded-xl border p-4 ${alert.color}`}
                    >
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
                        {alert.type}
                      </p>

                      <h4 className="mt-2 font-bold">
                        {alert.title}
                      </h4>

                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        {alert.message}
                      </p>
                    </article>
                  ))}
                </div>

                <Link
                  href="/dashboard/alerts"
                  className="mt-5 block text-sm font-semibold text-teal-800 hover:underline"
                >
                  View all alerts →
                </Link>
              </section>

              {/* Dashboard information */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-lg font-bold">
                  Transport intelligence
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Current map layer configuration
                </p>

                <div className="mt-6 space-y-4">
                  <div className="flex items-center gap-3 rounded-xl bg-blue-50 p-4">
                    <span className="text-2xl">✈️</span>

                    <div>
                      <p className="font-bold text-blue-800">
                        Air intelligence
                      </p>
                      <p className="text-xs text-blue-700">
                        Aircraft and flight route layer
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl bg-teal-50 p-4">
                    <span className="text-2xl">🚢</span>

                    <div>
                      <p className="font-bold text-teal-800">
                        Marine intelligence
                      </p>
                      <p className="text-xs text-teal-700">
                        Cargo vessels and maritime route layer
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <p className="text-sm font-semibold text-amber-800">
                      Tracking status
                    </p>

                    <p className="mt-1 text-xs leading-5 text-amber-700">
                      Demonstration positions are displayed. Live aircraft,
                      vessel and weather feeds are not connected yet.
                    </p>
                  </div>
                </div>
              </section>
            </div>

            {/* Recent shipments */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <h3 className="text-lg font-bold">
                    Recent shipments
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Example shipment records for the dashboard preview
                  </p>
                </div>

                <Link
                  href="/dashboard/shipments"
                  className="text-sm font-semibold text-teal-800 hover:underline"
                >
                  View all →
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-162.5 text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Shipment ID</th>
                      <th className="px-5 py-4">Route</th>
                      <th className="px-5 py-4">Transport</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Estimated arrival</th>
                    </tr>
                  </thead>

                  <tbody>
                    {shipments.map((shipment) => (
                      <tr
                        key={shipment.id}
                        className="border-t border-slate-100"
                      >
                        <td className="px-5 py-4 font-semibold">
                          {shipment.id}
                        </td>

                        <td className="px-5 py-4">
                          {shipment.route}
                        </td>

                        <td className="px-5 py-4">
                          {shipment.mode === "Air" ? (
                            <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
                              ✈️ Air
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
                              🚢 Marine
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              shipment.status === "In transit"
                                ? "bg-blue-50 text-blue-700"
                                : "bg-amber-50 text-amber-800"
                            }`}
                          >
                            {shipment.status}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {shipment.eta}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <p className="pb-3 text-center text-xs text-slate-400">
              ASTRA preview environment · Dashboard figures, alerts and
              shipment records are illustrative demo data.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
