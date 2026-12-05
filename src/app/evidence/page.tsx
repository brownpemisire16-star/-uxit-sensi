"use client";

import { useEffect, useState, type FormEvent } from "react";

type Evidence = {
  id: string;
  device_name: string;
  device_slug: string | null;
  specification_name: string;
  specification_value: string;
  created_at: string;
};

type EvidenceSource = {
  id: string;
  submission_id: string;
  source_name: string;
  source_url: string;
  evidence_notes: string | null;
};

const initialForm = {
  deviceName: "",
  deviceSlug: "",
  specificationName: "",
  specificationValue: "",
  sourceName: "",
  sourceUrl: "",
  evidenceNotes: "",
};

const fieldClass =
  "w-full rounded-xl border border-[#29414c] bg-[#f7faff] px-4 py-3 text-sm text-[#10213a] outline-none transition placeholder:text-[#91a0b3] focus:border-[#087bff] focus:ring-4 focus:ring-[#087bff]/10";

export default function EvidencePage() {
  const [form, setForm] = useState(initialForm);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [items, setItems] = useState<Evidence[]>([]);
  const [sources, setSources] = useState<EvidenceSource[]>([]);
  const [loadingEvidence, setLoadingEvidence] = useState(true);

  async function loadEvidence() {
    try {
      const response = await fetch("/api/evidence");
      const result = await response.json();

      if (response.ok) {
        setItems(result.submissions ?? []);
        setSources(result.sources ?? []);
      }
    } catch {
      // The submission form remains available if the public list is offline.
    } finally {
      setLoadingEvidence(false);
    }
  }

  useEffect(() => {
    loadEvidence();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const response = await fetch("/api/evidence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error ?? "Submission failed.");
        return;
      }

      setMessage("Evidence received! It is now pending review.");
      setForm(initialForm);
    } catch {
      setMessage("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7faff]">
      <section className="border-b border-[#1b303a] bg-[#ffffff]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#087bff]">
            UXIT SENSI · Community verification
          </p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-[#10213a] sm:text-5xl">
            Evidence Centre
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#718198] sm:text-base">
            Help improve our device information. Submit a specification
            correction with a reliable source. Our review process checks
            submissions before they become public.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-3xl border border-[#dce8f5] bg-[#ffffff] p-5 shadow-sm sm:p-8">
          <div className="mb-7">
            <span className="rounded-full bg-[#eaf4ff] px-3 py-1 text-xs font-bold text-[#087bff]">
              PUBLIC SUBMISSION
            </span>
            <h2 className="mt-4 text-2xl font-black text-[#10213a]">
              Submit device evidence
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#8191a5]">
              All submissions start as pending. They are not automatically
              treated as verified facts.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-bold text-[#c7d9df]">
                Device name *
              </label>
              <input
                required
                maxLength={100}
                className={fieldClass}
                placeholder="e.g. Tecno Spark 40"
                value={form.deviceName}
                onChange={(e) => setForm({ ...form, deviceName: e.target.value })}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-[#c7d9df]">
                Device slug (optional)
              </label>
              <input
                maxLength={150}
                className={fieldClass}
                placeholder="Device database slug, if known"
                value={form.deviceSlug}
                onChange={(e) => setForm({ ...form, deviceSlug: e.target.value })}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-bold text-[#c7d9df]">
                  Specification *
                </label>
                <input
                  required
                  maxLength={100}
                  className={fieldClass}
                  placeholder="e.g. Refresh rate"
                  value={form.specificationName}
                  onChange={(e) =>
                    setForm({ ...form, specificationName: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-bold text-[#c7d9df]">
                  Correct value *
                </label>
                <input
                  required
                  maxLength={500}
                  className={fieldClass}
                  placeholder="e.g. 120 Hz"
                  value={form.specificationValue}
                  onChange={(e) =>
                    setForm({ ...form, specificationValue: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="border-t border-[#dce8f5] pt-5">
              <h3 className="font-bold text-[#10213a]">Evidence source</h3>
              <p className="mt-1 text-xs text-[#8191a5]">
                Provide a source that supports the specification.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-[#c7d9df]">
                Source name *
              </label>
              <input
                required
                maxLength={100}
                className={fieldClass}
                placeholder="e.g. Official Tecno website"
                value={form.sourceName}
                onChange={(e) => setForm({ ...form, sourceName: e.target.value })}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-[#c7d9df]">
                Source URL *
              </label>
              <input
                required
                type="url"
                maxLength={2048}
                className={fieldClass}
                placeholder="https://example.com/device-specifications"
                value={form.sourceUrl}
                onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-[#c7d9df]">
                Evidence notes (optional)
              </label>
              <textarea
                rows={4}
                maxLength={1000}
                className={fieldClass}
                placeholder="Explain where the source confirms this specification..."
                value={form.evidenceNotes}
                onChange={(e) =>
                  setForm({ ...form, evidenceNotes: e.target.value })
                }
              />
            </div>

            {message && (
              <div
                role="status"
                className="rounded-xl border border-[#dce8f5] bg-[#eaf4ff] p-4 text-sm font-semibold text-[#087bff]"
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-[#087bff] px-5 py-4 text-sm font-black text-[#ffffff] shadow-lg shadow-[#087bff]/10 transition hover:bg-[#0564dc] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "Submitting..." : "Submit for verification"}
            </button>

            <p className="text-center text-xs leading-5 text-[#8191a5]">
              Submission does not guarantee approval. Do not submit private
              information.
            </p>
          </form>
        </section>

        <aside className="space-y-6">
          <section className="rounded-3xl bg-[#ffffff] p-6 text-white">
            <p className="text-xs font-black uppercase tracking-widest text-[#087bff]">
              Verification process
            </p>
            <div className="mt-6 space-y-5">
              {[
                ["01", "Submission received", "Your correction and source are saved."],
                ["02", "Evidence review", "The source is checked for relevance."],
                ["03", "Decision recorded", "The submission is approved, rejected or needs more evidence."],
                ["04", "Public verification", "Only approved evidence is displayed."],
              ].map(([number, title, description]) => (
                <div key={number} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eaf4ff]0/20 text-sm font-black text-[#087bff]">
                    {number}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold">{title}</h3>
                    <p className="mt-1 text-xs leading-5 text-[#8191a5]">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-[#dce8f5] bg-[#ffffff] p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-black text-[#10213a]">
                Approved evidence
              </h2>
              <span className="rounded-full bg-[#eaf4ff] px-3 py-1 text-xs font-bold text-[#087bff]">
                VERIFIED
              </span>
            </div>

            {loadingEvidence ? (
              <p className="mt-5 text-sm text-[#8191a5]">Loading evidence...</p>
            ) : items.length === 0 ? (
              <p className="mt-5 rounded-xl bg-[#f7faff] p-4 text-sm text-[#8191a5]">
                No approved evidence yet. Approved submissions will appear here.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {items.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-[#dce8f5] p-4"
                  >
                    <p className="text-xs font-bold text-[#087bff]">
                      {item.device_name}
                    </p>
                    <h3 className="mt-2 font-bold text-[#10213a]">
                      {item.specification_name}
                    </h3>
                    <p className="mt-1 text-lg font-black text-[#10213a]">
                      {item.specification_value}
                    </p>
                    <div className="mt-3 space-y-2">
                      {sources
                        .filter((source) => source.submission_id === item.id)
                        .map((source) => (
                          <a
                            key={source.id}
                            href={source.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block break-all text-xs font-semibold text-[#087bff] underline"
                          >
                            {source.source_name}
                          </a>
                        ))}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
