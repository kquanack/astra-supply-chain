
"use client";
import DashboardSidebar from "../../../components/layout/dashboard-sidebar";
import { useState } from "react";

const documentData = [
  {
    id: "DOC-001",
    name: "Commercial Invoice",
    description: "Details the goods, seller, buyer, prices, and transaction terms.",
    requirement: "Commonly required",
    category: "Commercial",
  },
  {
    id: "DOC-002",
    name: "Packing List",
    description: "Describes packages, quantities, weights, and dimensions.",
    requirement: "Commonly required",
    category: "Commercial",
  },
  {
    id: "DOC-003",
    name: "Bill of Lading",
    description: "A transport document used for marine freight.",
    requirement: "Marine shipments",
    category: "Transport",
  },
  {
    id: "DOC-004",
    name: "Air Waybill",
    description: "A transport document used for air freight.",
    requirement: "Air shipments",
    category: "Transport",
  },
  {
    id: "DOC-005",
    name: "Certificate of Origin",
    description: "Certifies the country of origin of exported goods when applicable.",
    requirement: "When applicable",
    category: "Compliance",
  },
  {
    id: "DOC-006",
    name: "Customs Declaration",
    description: "Provides shipment information required for customs processing.",
    requirement: "As per regulations",
    category: "Compliance",
  },
];

export default function DocumentsPage() {
  const [selectedFiles, setSelectedFiles] = useState<Record<string, string>>({});
  const [category, setCategory] = useState("All");

  const filteredDocuments = documentData.filter((document) => {
    return category === "All" || document.category === category;
  });

  function handleFileSelect(documentId: string, file: File | undefined) {
    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Please select a PDF, JPG, or PNG file.");
      return;
    }

    setSelectedFiles((previous) => ({
      ...previous,
      [documentId]: file.name,
    }));
  }

  return (
    <main className="min-h-screen bg-[#f3f7fa] text-[#18384b]">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <DashboardSidebar active="documents" />

        {/* Main content */}
        <section className="min-w-0 flex-1">

          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5 md:px-8">
            <div>
              <p className="text-sm text-slate-500">Customer workspace</p>
              <h1 className="text-xl font-bold">Document Centre</h1>
            </div>

            <span className="rounded-full bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
              DEMO MODE
            </span>
          </header>

          <div className="space-y-7 p-5 md:p-8">

            {/* Heading */}
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-teal-700">
                Export documentation
              </p>
              <h2 className="mt-2 text-3xl font-bold md:text-4xl">
                Your document workspace
              </h2>
              <p className="mt-2 max-w-2xl text-slate-500">
                Understand common export documents and select files for your
                future document verification workflow.
              </p>
            </div>

            {/* Information notice */}
            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
              <h3 className="font-bold text-blue-900">
                Important documentation guidance
              </h3>
              <p className="mt-2 text-sm leading-6 text-blue-800">
                Document requirements depend on the product, origin country,
                destination, transport mode, and applicable regulations.
                The list below is a general learning reference, not a
                declaration that every document is mandatory.
              </p>
            </div>

            {/* Summary */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Document types</p>
                <p className="mt-3 text-3xl font-bold">06</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Files selected</p>
                <p className="mt-3 text-3xl font-bold">
                  {Object.keys(selectedFiles).length.toString().padStart(2, "0")}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Verified documents</p>
                <p className="mt-3 text-3xl font-bold">00</p>
              </div>
            </div>

            {/* Filter */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <label htmlFor="document-category" className="mb-2 block font-bold">
                Filter document category
              </label>

              <select
                id="document-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-teal-700 md:max-w-sm"
              >
                <option value="All">All documents</option>
                <option value="Commercial">Commercial documents</option>
                <option value="Transport">Transport documents</option>
                <option value="Compliance">Compliance documents</option>
              </select>
            </section>

            {/* Document cards */}
            <section>
              <div className="mb-5">
                <h3 className="text-xl font-bold">Export document checklist</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Select a file against the relevant document type.
                </p>
              </div>

              <div className="grid gap-5 xl:grid-cols-2">
                {filteredDocuments.map((document) => (
                  <article
                    key={document.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                          {document.id} · {document.category}
                        </p>

                        <h4 className="mt-3 text-lg font-bold">
                          {document.name}
                        </h4>
                      </div>

                      <span className="rounded-lg bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800">
                        Document
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {document.description}
                    </p>

                    <div className="mt-4 rounded-xl bg-[#f3f7fa] p-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Applicability
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-700">
                        {document.requirement}
                      </p>
                    </div>

                    <div className="mt-5">
                      <label
                        htmlFor={`file-${document.id}`}
                        className="block cursor-pointer rounded-xl border border-dashed border-teal-700 bg-teal-50 p-4 text-center transition hover:bg-teal-100"
                      >
                        <span className="font-semibold text-teal-900">
                          {selectedFiles[document.id]
                            ? "Choose another file"
                            : "＋ Select document file"}
                        </span>

                        <span className="mt-1 block text-xs text-slate-500">
                          PDF, JPG, or PNG
                        </span>
                      </label>

                      <input
                        id={`file-${document.id}`}
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        className="hidden"
                        onChange={(event) =>
                          handleFileSelect(
                            document.id,
                            event.target.files?.[0]
                          )
                        }
                      />

                      {selectedFiles[document.id] && (
                        <div className="mt-3 rounded-lg bg-slate-50 p-3">
                          <p className="break-all text-sm font-medium text-slate-700">
                            {selectedFiles[document.id]}
                          </p>
                          <p className="mt-1 text-xs text-amber-700">
                            Selected locally · Not uploaded or verified
                          </p>
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Footer information */}
            <div className="rounded-2xl bg-[#18384b] p-6 text-white">
              <h3 className="text-xl font-bold">
                Document verification
              </h3>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-200">
                ASTRA will later support secure document storage, file
                verification, shipment association, and document status
                tracking through its backend.
              </p>

              <span className="mt-5 inline-block rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-teal-200">
                Backend integration pending
              </span>
            </div>

            <p className="text-center text-xs text-slate-400">
              ASTRA preview environment · Files selected here remain in the
              browser and are not uploaded to a server.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
