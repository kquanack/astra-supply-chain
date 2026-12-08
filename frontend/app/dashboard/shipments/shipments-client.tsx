
"use client";

import DashboardSidebar from "../../../components/layout/dashboard-sidebar";
import { getShipments, type Shipment } from "../../../lib/api";
import { useCallback, useEffect, useMemo, useState } from "react";

export default function ShipmentsPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState("All");
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadShipments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getShipments();
      setShipments(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load shipments."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadShipments();
  }, [loadShipments]);

  const filteredShipments = useMemo(() => {
    return shipments.filter((shipment) => {
      const transportModes = [
        ...new Set(shipment.legs.map((leg) => leg.transport_mode)),
      ];

      const matchesSearch = [
        shipment.shipment_number,
        shipment.origin,
        shipment.destination,
        ...transportModes,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesMode =
        mode === "All" || transportModes.includes(mode as "Air" | "Marine");

      const matchesStatus =
        status === "All" || shipment.status === status;

      return matchesSearch && matchesMode && matchesStatus;
    });
  }, [shipments, search, mode, status]);

  const inTransitCount = shipments.filter(
    (shipment) => shipment.status.toLowerCase() === "in transit"
  ).length;

  const deliveredCount = shipments.filter(
    (shipment) => shipment.status.toLowerCase() === "delivered"
  ).length;

  function formatDate(value: string | null) {
    if (!value) return "Not scheduled";

    return new Date(value).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function statusStyle(value: string) {
    switch (value.toLowerCase()) {
      case "delivered":
        return "bg-green-50 text-green-700";
      case "under review":
      case "delayed":
        return "bg-amber-50 text-amber-800";
      case "in transit":
        return "bg-blue-50 text-blue-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  }

  return (
    <main className="min-h-screen bg-[#f3f7fa] text-[#18384b]">
      <div className="flex min-h-screen">
        <DashboardSidebar active="shipments" />

        <section className="min-w-0 flex-1">
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5 md:px-8">
            <div>
              <p className="text-sm text-slate-500">Customer workspace</p>
              <h1 className="text-xl font-bold">Shipment Management</h1>
            </div>

            <span className="rounded-full bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800">
              LIVE DATABASE
            </span>
          </header>

          <div className="space-y-7 p-5 md:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-widest text-teal-700">
                  Operations
                </p>
                <h2 className="mt-2 text-3xl font-bold">Your shipments</h2>
                <p className="mt-2 text-slate-500">
                  Search, filter, and review your database-backed shipments.
                </p>
              </div>

              <button
                type="button"
                onClick={loadShipments}
                disabled={loading}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#18384b] transition hover:bg-slate-50 disabled:opacity-50"
              >
                {loading ? "Refreshing..." : "↻ Refresh"}
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <p className="font-semibold">Unable to load shipments</p>
                <p className="mt-1">{error}</p>
                <button
                  type="button"
                  onClick={loadShipments}
                  className="mt-3 font-semibold underline"
                >
                  Try again
                </button>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Total records</p>
                <p className="mt-3 text-3xl font-bold">
                  {loading ? "—" : shipments.length.toString().padStart(2, "0")}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">In transit</p>
                <p className="mt-3 text-3xl font-bold">
                  {loading ? "—" : inTransitCount.toString().padStart(2, "0")}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Delivered</p>
                <p className="mt-3 text-3xl font-bold">
                  {loading ? "—" : deliveredCount.toString().padStart(2, "0")}
                </p>
              </div>
            </div>

            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-bold">Find a shipment</h3>

              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search ID, origin or destination..."
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                />

                <select
                  value={mode}
                  onChange={(event) => setMode(event.target.value)}
                  className="rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-teal-700"
                >
                  <option value="All">All transport modes</option>
                  <option value="Air">Air</option>
                  <option value="Marine">Marine</option>
                </select>

                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                  className="rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-teal-700"
                >
                  <option value="All">All statuses</option>
                  <option value="Planned">Planned</option>
                  <option value="In Transit">In Transit</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Delayed">Delayed</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setMode("All");
                  setStatus("All");
                }}
                className="mt-4 text-sm font-semibold text-teal-800 hover:underline"
              >
                Clear filters
              </button>
            </section>

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <h3 className="text-lg font-bold">Shipment records</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {loading ? "Loading records..." : `${filteredShipments.length} records found`}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-212.5 text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Shipment ID</th>
                      <th className="px-5 py-4">Origin</th>
                      <th className="px-5 py-4">Destination</th>
                      <th className="px-5 py-4">Transport</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Estimated arrival</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loading && (
                      <tr>
                        <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                          Loading your shipments...
                        </td>
                      </tr>
                    )}

                    {!loading && !error && filteredShipments.map((shipment) => {
                      const modes = [
                        ...new Set(shipment.legs.map((leg) => leg.transport_mode)),
                      ];

                      return (
                        <tr
                          key={shipment.id}
                          className="border-t border-slate-100 hover:bg-slate-50"
                        >
                          <td className="px-5 py-4 font-bold">
                            {shipment.shipment_number}
                          </td>
                          <td className="px-5 py-4">{shipment.origin}</td>
                          <td className="px-5 py-4">{shipment.destination}</td>
                          <td className="px-5 py-4">
                            <div className="flex flex-wrap gap-1">
                              {modes.map((transport) => (
                                <span
                                  key={transport}
                                  className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium"
                                >
                                  {transport}
                                </span>
                              ))}
                            </div>
                            <p className="mt-1 text-xs text-slate-400">
                              {shipment.legs.length} transport leg(s)
                            </p>
                          </td>
                          <td className="px-5 py-4">
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(shipment.status)}`}>
                              {shipment.status}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-slate-600">
                            {formatDate(shipment.estimated_delivery)}
                          </td>
                        </tr>
                      );
                    })}

                    {!loading && !error && filteredShipments.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                          No shipments match your search. Try changing the filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <p className="text-center text-xs text-slate-400">
              ASTRA · Shipment records retrieved from your authenticated customer database.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
