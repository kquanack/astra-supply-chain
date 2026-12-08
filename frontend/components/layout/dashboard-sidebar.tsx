
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

const workspaceLinks = [
  { label: "Overview", href: "/dashboard", icon: "▦", key: "overview" },
  { label: "Shipments", href: "/dashboard/shipments", icon: "📦", key: "shipments" },
  { label: "Alerts", href: "/dashboard/alerts", icon: "⚠", key: "alerts" },
  { label: "Documents", href: "/dashboard/documents", icon: "▤", key: "documents" },
];

export default function DashboardSidebar({
  active,
}: {
  active: string;
}) {
  const router = useRouter();

  function handleLogout() {
    sessionStorage.removeItem("astra_access_token");
    sessionStorage.removeItem("astra_user");

    router.replace("/login");
    router.refresh();
  }

  return (
    <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white p-6 lg:flex lg:flex-col">
      <Link
        href="/"
        className="text-2xl font-bold tracking-[0.2em] text-[#18384b]"
      >
        ASTRA.
      </Link>

      <p className="mb-4 mt-12 text-xs font-bold uppercase tracking-widest text-slate-400">
        Workspace
      </p>

      <nav className="space-y-2">
        {workspaceLinks.map((item) => {
          const isActive = active === item.key;

          return (
            <Link
              key={item.key}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 font-medium transition ${
                isActive
                  ? "bg-[#18384b] text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <p className="mb-4 mt-10 text-xs font-bold uppercase tracking-widest text-slate-400">
        Learning
      </p>

      <Link
        href="/export-guide"
        className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 transition hover:bg-slate-100"
      >
        <span>◈</span>
        Beginner Export Guide
      </Link>

      <div className="mt-auto rounded-2xl bg-[#18384b] p-5 text-white">
        <p className="text-sm font-semibold text-teal-200">
          ASTRA assistance
        </p>

        <p className="mt-2 text-sm leading-6 text-slate-200">
          Learn about exporting and understand your supply chain operations.
        </p>

        <Link
          href="/export-guide"
          className="mt-4 inline-block text-sm font-semibold text-teal-200 hover:underline"
        >
          Explore learning guide →
        </Link>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-5 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-semibold text-red-600 transition hover:bg-red-50"
      >
        <span>↪</span>
        Logout
      </button>
    </aside>
  );
}
