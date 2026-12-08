
import Link from "next/link";

export default function RegisterPage() {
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
              Join ASTRA
            </p>

            <h1 className="max-w-lg text-4xl font-bold leading-tight text-[#18384b] md:text-5xl">
              Your journey into smarter global trade starts here.
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">
              Create your workspace to manage shipments, understand export
              processes, and access intelligent supply chain assistance.
            </p>

            <div className="mt-10 rounded-2xl bg-[#18384b] p-7 text-white">
              <p className="text-sm text-teal-200">One connected platform</p>
              <h2 className="mt-3 text-2xl font-semibold">
                Learn. Monitor. Grow.
              </h2>
              <p className="mt-3 leading-7 text-slate-200">
                From your first export to complex global operations, ASTRA
                helps you move forward with confidence.
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm md:p-10">
            <h2 className="text-3xl font-bold text-[#18384b]">
              Create account
            </h2>

            <p className="mt-2 text-slate-500">
              Set up your ASTRA customer workspace.
            </p>

            <form className="mt-8 space-y-4">
              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-700">
                  Full name
                </label>
                <input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div>
                <label htmlFor="company" className="mb-2 block text-sm font-medium text-slate-700">
                  Company name
                </label>
                <input
                  id="company"
                  type="text"
                  placeholder="Enter your company name"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
                  Work email
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="you@company.com"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  placeholder="Create a password"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <button
                type="button"
                className="w-full rounded-xl bg-[#18384b] px-5 py-3.5 font-semibold text-white transition hover:bg-[#24536b]"
              >
                Create your account
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-slate-600">
              Already registered?{" "}
              <Link href="/login" className="font-semibold text-teal-700 hover:underline">
                Sign in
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
