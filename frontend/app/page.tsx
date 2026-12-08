
import Link from "next/link";

const features = [
  {
    number: "01",
    title: "Understand exports",
    description:
      "Learn the international export process with simple, step-by-step guidance.",
  },
  {
    number: "02",
    title: "Monitor shipments",
    description:
      "Bring your air and marine shipments together in one operational workspace.",
  },
  {
    number: "03",
    title: "Anticipate risks",
    description:
      "Understand potential disruptions and receive actionable recommendations.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#F4F7FA] text-[#142B40]">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
        <Link href="/" className="text-2xl font-bold tracking-[0.18em]">
          ASTRA<span className="text-teal-600">.</span>
        </Link>

        <nav className="flex items-center gap-5 text-sm font-medium">
          <Link
            href="/export-guide"
            className="hidden sm:block hover:text-teal-700"
          >
            Export guide
          </Link>
          <Link href="/login" className="hover:text-teal-700">
            Sign in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-[#173B54] px-5 py-3 text-white transition hover:bg-[#24536E]"
          >
            Get started
          </Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-7xl gap-14 px-6 py-20 lg:grid-cols-2 lg:items-center lg:px-10 lg:py-28">
        <div>
          <p className="mb-6 text-sm font-bold uppercase tracking-[0.22em] text-teal-700">
            Supply chain intelligence
          </p>

          <h1 className="max-w-2xl text-5xl font-semibold leading-tight tracking-tight sm:text-6xl">
            Move cargo with
            <span className="block text-teal-700">
              greater confidence.
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
            From your first export journey to intelligent shipment
            monitoring, ASTRA helps you understand operations,
            anticipate risks, and take informed action.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/register"
              className="rounded-lg bg-[#173B54] px-7 py-4 font-semibold text-white transition hover:bg-[#24536E]"
            >
              Create your account
            </Link>

            <Link
              href="/export-guide"
              className="rounded-lg border border-slate-300 bg-white px-7 py-4 font-semibold transition hover:border-teal-600"
            >
              New to exporting?
            </Link>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/60">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                ASTRA workspace
              </p>
              <h2 className="mt-1 text-xl font-semibold">
                Intelligence overview
              </h2>
            </div>
            <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
              Platform preview
            </span>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Transport modes</p>
              <p className="mt-2 text-2xl font-bold">Air + Marine</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-5">
              <p className="text-sm text-slate-500">Core intelligence</p>
              <p className="mt-2 text-2xl font-bold">Predictive</p>
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-[#173B54] p-6 text-white">
            <p className="text-sm text-slate-300">
              Our mission
            </p>
            <p className="mt-3 text-xl font-medium leading-8">
              Detect potential problems early. Explain what matters.
              Help customers take the right action.
            </p>
          </div>

          <p className="mt-5 text-xs text-slate-400">
            Operational information will appear after verified data
            integrations are connected.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24 lg:px-10">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-teal-700">
          One connected platform
        </p>

        <div className="mt-7 grid gap-5 md:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.number}
              className="rounded-2xl border border-slate-200 bg-white p-7"
            >
              <p className="text-sm font-bold text-teal-700">
                {feature.number}
              </p>
              <h3 className="mt-5 text-xl font-semibold">
                {feature.title}
              </h3>
              <p className="mt-3 leading-7 text-slate-600">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 px-6 py-7 text-center text-sm text-slate-500">
        ASTRA Supply Chain Intelligence Platform
      </footer>
    </main>
  );
}
