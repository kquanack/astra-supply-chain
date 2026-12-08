
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function DashboardAuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let active = true;

    async function verifySession() {
      const token = sessionStorage.getItem("astra_access_token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        if (!response.ok) {
          sessionStorage.removeItem("astra_access_token");
          sessionStorage.removeItem("astra_user");
          router.replace("/login");
          return;
        }

        if (active) {
          setAuthorized(true);
        }
      } catch {
        if (active) {
          router.replace("/login");
        }
      }
    }

    verifySession();

    return () => {
      active = false;
    };
  }, [router]);

  if (!authorized) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f3f7fa]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700" />

          <p className="mt-4 font-medium text-[#18384b]">
            Verifying your ASTRA account...
          </p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
