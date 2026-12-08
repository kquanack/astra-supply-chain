
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loginUser, saveAuthSession } from "../../../lib/auth";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await loginUser({
        email,
        password,
      });

      saveAuthSession(result);
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to sign in"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f3f7fa] px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="text-2xl font-bold tracking-[0.2em] text-[#18384b]"
        >
          ASTRA.
        </Link>

        <div className="grid min-h-[80vh] items-center gap-12 py-12 md:grid-cols-2">
          <section>
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-teal-700">
              Your supply chain workspace
            </p>

            <h1 className="max-w-lg text-4xl font-bold leading-tight text-[#18384b] md:text-5xl">
              Welcome back to smarter global trade.
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">
              Access shipment visibility, predictive intelligence, export
              assistance, and your personalized ASTRA workspace.
            </p>

            <div className="mt-10 rounded-2xl bg-[#18384b] p-7 text-white">
              <p className="text-sm text-teal-200">ASTRA intelligence</p>
              <h2 className="mt-3 text-2xl font-semibold">
                Detect. Predict. Act.
              </h2>
              <p className="mt-3 leading-7 text-slate-200">
                Understand risks early and make more confident supply chain
                decisions.
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm md:p-10">
            <h2 className="text-3xl font-bold text-[#18384b]">
              Sign in
            </h2>

            <p className="mt-2 text-slate-500">
              Enter your account details to continue.
            </p>

            <form className="mt-8 space-y-5" onSubmit={handleLogin}>
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@company.com"
                  required
                  autoComplete="email"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#18384b] px-5 py-3.5 font-semibold text-white transition hover:bg-[#24536b] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-slate-600">
              New to ASTRA?{" "}
              <Link
                href="/register"
                className="font-semibold text-teal-700 hover:underline"
              >
                Create an account
              </Link>
            </p>

            <Link
              href="/"
              className="mt-5 block text-center text-sm text-slate-500 hover:text-teal-700"
            >
              ← Back to homepage
            </Link>
          </section>
        </div>
      </div>
    </main>
  );
}
