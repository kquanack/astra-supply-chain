
import Link from "next/link";

const stages = [
  {
    number: "01",
    title: "Export readiness",
    description: "Understand your product, business readiness, and the basic requirements for entering an international market.",
    action: "Check whether your business and product are ready."
  },
  {
    number: "02",
    title: "Prepare for export",
    description: "Explore target markets, identify potential buyers, and understand product-specific requirements.",
    action: "Research your destination market and buyer."
  },
  {
    number: "03",
    title: "Prepare export documents",
    description: "Learn why commercial invoices, packing lists, shipping documents, and certificates may be required.",
    action: "Organize the documents relevant to your shipment."
  },
  {
    number: "04",
    title: "Choose transportation",
    description: "Compare air freight and marine freight based on urgency, cargo type, cost, and destination.",
    action: "Select a suitable transport method."
  },
  {
    number: "05",
    title: "Customs and compliance",
    description: "Understand export declarations, customs clearance, duties, and destination-country requirements.",
    action: "Check the rules that apply to your product and route."
  },
  {
    number: "06",
    title: "Monitor your shipment",
    description: "Understand shipment milestones, estimated arrival times, weather risks, and delay alerts.",
    action: "Monitor progress and respond to important alerts."
  },
  {
    number: "07",
    title: "Delivery and completion",
    description: "Follow delivery confirmation, review final documents, and close your export transaction.",
    action: "Verify delivery and complete your records."
  }
];

export default function ExportGuidePage() {
  return (
    <main className="min-h-screen bg-[#f3f7fa]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-2xl font-bold tracking-[0.2em] text-[#18384b]">
            ASTRA.
          </Link>
          <div className="flex items-center gap-5 text-sm font-medium text-slate-700">
            <Link href="/login" className="hover:text-teal-700">Sign in</Link>
            <Link href="/register" className="rounded-xl bg-[#18384b] px-5 py-3 text-white hover:bg-[#24536b]">
              Get started
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-teal-700">
          ASTRA learning centre
        </p>

        <div className="mt-5 grid gap-10 md:grid-cols-[1.3fr_0.7fr] md:items-center">
          <div>
            <h1 className="max-w-3xl text-4xl font-bold leading-tight text-[#18384b] md:text-6xl">
              Your first export, made easier.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              New to international trade? Follow this beginner-friendly guide
              to understand the export journey, from preparing your business
              to delivering your shipment.
            </p>
            <a href="#export-journey" className="mt-8 inline-block rounded-xl bg-[#18384b] px-7 py-4 font-semibold text-white hover:bg-[#24536b]">
              Explore the export journey →
            </a>
          </div>

          <div className="rounded-3xl bg-[#18384b] p-8 text-white">
            <p className="text-sm font-medium text-teal-200">Your learning path</p>
            <h2 className="mt-3 text-3xl font-bold">7 essential stages</h2>
            <p className="mt-4 leading-7 text-slate-200">
              Understand what to do, why it matters, and what to prepare
              at every stage of an export journey.
            </p>
            <div className="mt-7 flex gap-3">
              <div className="rounded-xl bg-white/10 px-4 py-3">
                <p className="text-2xl font-bold">Air</p>
                <p className="text-xs text-slate-300">Freight</p>
              </div>
              <div className="rounded-xl bg-white/10 px-4 py-3">
                <p className="text-2xl font-bold">Marine</p>
                <p className="text-xs text-slate-300">Freight</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="export-journey" className="mx-auto max-w-7xl px-6 pb-20">
        <div className="mb-10">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-teal-700">
            Step-by-step learning
          </p>
          <h2 className="mt-3 text-3xl font-bold text-[#18384b] md:text-4xl">
            The export journey
          </h2>
          <p className="mt-3 max-w-2xl text-slate-600">
            Start with the basics and work through each stage at your own pace.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {stages.map((stage) => (
            <article
              key={stage.number}
              className="rounded-2xl border border-slate-200 bg-white p-7 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 font-bold text-teal-800">
                  {stage.number}
                </span>
                <h3 className="text-xl font-bold text-[#18384b]">
                  {stage.title}
                </h3>
              </div>
              <p className="mt-5 leading-7 text-slate-600">
                {stage.description}
              </p>
              <div className="mt-5 rounded-xl bg-[#f3f7fa] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  Your next action
                </p>
                <p className="mt-2 text-sm font-medium text-slate-700">
                  {stage.action}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 rounded-3xl bg-[#18384b] p-8 text-center text-white md:p-12">
          <p className="text-sm font-bold uppercase tracking-widest text-teal-200">
            Ready to move forward?
          </p>
          <h2 className="mt-4 text-3xl font-bold">
            Start your ASTRA journey.
          </h2>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-200">
            Create your account to access your supply chain workspace and
            prepare for smarter export operations.
          </p>
          <Link href="/register" className="mt-7 inline-block rounded-xl bg-white px-7 py-4 font-semibold text-[#18384b] hover:bg-slate-100">
            Create your account
          </Link>
        </div>

        <p className="mt-8 text-center text-xs leading-6 text-slate-500">
          Educational guidance only. Export requirements vary by product,
          origin country, and destination country. Always verify applicable
          requirements with the relevant authorities and qualified professionals.
        </p>
      </section>
    </main>
  );
}
