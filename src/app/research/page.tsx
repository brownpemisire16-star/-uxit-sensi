"use client";

import { FormEvent, useState } from "react";

type DeviceMatch = {
  name: string;
  slug: string;
  detailUrl: string;
  sourceUrl: string;
  status: string;
};

type ReferenceResult = {
  title: string;
  excerpt: string;
  url: string;
  source: string;
  status: string;
};

type ResearchLink = {
  title: string;
  source: string;
  url: string;
};

type ResearchData = {
  query: string;
  deviceMatches: DeviceMatch[];
  referenceResults: ReferenceResult[];
  researchLinks: ResearchLink[];
  sources?: {
    deviceDatabase: string;
    referenceSearch: string;
  };
  notice?: string;
  error?: string;
};

export default function ResearchPage() {
  const [query, setQuery] = useState("");
  const [data, setData] = useState<ResearchData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const searchTerm = query.trim();

    if (searchTerm.length < 2) {
      setError("Enter at least two characters to begin research.");
      setData(null);
      return;
    }

    setLoading(true);
    setError("");
    setData(null);

    try {
      const response = await fetch(
        `/api/research?q=${encodeURIComponent(searchTerm)}`
      );
      const result: ResearchData = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Research could not be completed.");
      }

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <section className="border-b border-blue-100 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#087BFF]">
              <span className="h-2 w-2 rounded-full bg-[#087BFF]" />
              UXIT SENSI Research Centre
            </div>

            <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
              Research devices.
              <span className="block text-[#087BFF]">
                Find reliable sources.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              Find device records and research references before using
              specifications to create sensitivity recommendations.
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            className="mt-9 flex max-w-3xl flex-col gap-3 rounded-2xl border border-blue-100 bg-white p-3 shadow-sm sm:flex-row"
          >
            <label htmlFor="research-search" className="sr-only">
              Search for a phone or device
            </label>
            <input
              id="research-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search a phone model, e.g. Tecno Spark 40"
              maxLength={100}
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#087BFF] focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[#087BFF] px-7 py-4 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Researching..." : "Start research"}
            </button>
          </form>

          {error && (
            <p
              role="alert"
              className="mt-4 max-w-3xl rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-blue-100 bg-white p-5">
            <div className="text-sm font-semibold text-slate-500">
              Device database
            </div>
            <div className="mt-2 text-xl font-black">Device records</div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Search available phone records and open their source information.
            </p>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-white p-5">
            <div className="text-sm font-semibold text-slate-500">
              Reference research
            </div>
            <div className="mt-2 text-xl font-black">Source discovery</div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Find additional technical references to investigate.
            </p>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-white p-5">
            <div className="text-sm font-semibold text-slate-500">
              Evidence status
            </div>
            <div className="mt-2 text-xl font-black">Review required</div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Search results remain unverified until their evidence is checked.
            </p>
          </div>
        </div>

        {!data && !loading && (
          <div className="mt-10 rounded-2xl border border-dashed border-blue-200 bg-white px-5 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl font-black text-[#087BFF]">
              R
            </div>
            <h2 className="mt-5 text-xl font-bold">Ready to research?</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Enter a phone model above. Device matches and available research
              references will appear here.
            </p>
          </div>
        )}

        {loading && (
          <div
            className="mt-10 rounded-2xl border border-blue-100 bg-white px-5 py-14 text-center"
            role="status"
          >
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-[#087BFF]" />
            <p className="mt-4 font-semibold">Searching research sources...</p>
            <p className="mt-1 text-sm text-slate-500">
              Checking available device records and references.
            </p>
          </div>
        )}

        {data && (
          <div className="mt-10 space-y-8">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#087BFF]">
                  Research results
                </p>
                <h2 className="mt-1 text-2xl font-black">
                  Results for "{data.query}"
                </h2>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-semibold">
                <span className="rounded-full bg-blue-50 px-3 py-2 text-blue-700">
                  {data.deviceMatches.length} device matches
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-2 text-slate-700">
                  {data.referenceResults.length} references
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
              <strong>Important evidence notice:</strong>{" "}
              {data.notice ||
                "These results are research leads, not verified specifications. Review each source before using its information."}
            </div>

            <section>
              <div className="mb-4">
                <h3 className="text-xl font-bold">Device database matches</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Records discovered in the available device database.
                </p>
              </div>

              {data.deviceMatches.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
                  No matching device records were found. Try a shorter model
                  name or check the reference links below.
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {data.deviceMatches.map((device) => (
                    <article
                      key={device.slug}
                      className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <h4 className="text-lg font-bold">{device.name}</h4>
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                          {device.status}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-slate-500">
                        Database record · {device.slug}
                      </p>
                      <div className="mt-5 flex flex-wrap gap-3">
                        <a
                          href={device.detailUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg bg-[#087BFF] px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
                        >
                          Open device record
                        </a>
                        <a
                          href={device.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg border border-blue-200 px-4 py-2.5 text-sm font-bold text-[#087BFF] hover:bg-blue-50"
                        >
                          View source
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section>
              <div className="mb-4">
                <h3 className="text-xl font-bold">Reference results</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Additional information to investigate. Check the original
                  pages before relying on their contents.
                </p>
              </div>

              {data.referenceResults.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
                  No reference results were returned. You can still use the
                  external research links below.
                </div>
              ) : (
                <div className="space-y-3">
                  {data.referenceResults.map((reference) => (
                    <article
                      key={reference.url}
                      className="rounded-2xl border border-slate-200 bg-white p-5"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          {reference.source}
                        </span>
                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                          {reference.status}
                        </span>
                      </div>
                      <h4 className="mt-2 font-bold">{reference.title}</h4>
                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {reference.excerpt}
                      </p>
                      <a
                        href={reference.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-block text-sm font-bold text-[#087BFF] hover:underline"
                      >
                        Open original reference →
                      </a>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section>
              <div className="mb-4">
                <h3 className="text-xl font-bold">
                  Manufacturer and technical searches
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Use these searches to locate official specifications and
                  supporting technical information.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {data.researchLinks.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-2xl border border-blue-100 bg-white p-5 transition hover:border-[#087BFF] hover:shadow-sm"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-[#087BFF]">
                      {link.source}
                    </p>
                    <h4 className="mt-2 font-bold">{link.title}</h4>
                    <span className="mt-4 inline-block text-sm font-semibold text-slate-500">
                      Open search →
                    </span>
                  </a>
                ))}
              </div>
            </section>

            <div className="rounded-2xl border border-blue-100 bg-white p-5 text-sm leading-6 text-slate-600">
              <strong className="text-slate-900">Data attribution:</strong>{" "}
              Device database: {data.sources?.deviceDatabase || "TechAPI"}.
              Device data is provided under CC BY-SA 4.0. Reference discovery:{" "}
              {data.sources?.referenceSearch || "Wikipedia"}.
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
