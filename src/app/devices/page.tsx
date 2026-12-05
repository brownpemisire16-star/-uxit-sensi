"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Device = {
  slug: string;
  name: string;
  url: string;
};

type DeviceResponse = {
  count: number;
  totalInProvider: number | null;
  results: Device[];
  source?: {
    name: string;
    attribution: string;
    projectUrl: string;
    license: string;
    licenseUrl: string;
  };
};

export default function DevicesPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Device[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");
  const [source, setSource] = useState<DeviceResponse["source"]>();

  useEffect(() => {
    const search = query.trim();

    if (search.length < 2) {
      setResults([]);
      setLoading(false);
      setSearched(false);
      setError("");
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `/api/devices?q=${encodeURIComponent(search)}&limit=30`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Device search is temporarily unavailable.");
        }

        const data: DeviceResponse = await response.json();

        setResults(data.results || []);
        setSource(data.source);
        setSearched(true);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
          setResults([]);
          setSearched(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return (
    <main className="min-h-screen bg-[#f7faff] text-[#10213a]">
      <section className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="max-w-3xl">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#087bff]">
            Global device directory
          </p>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Find your exact phone.
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-7 text-[#718198] sm:text-lg">
            Search smartphone models from manufacturers around the world.
            Select the exact model variant to continue to your Free Fire
            sensitivity setup.
          </p>
        </div>

        <div className="mt-10 max-w-3xl">
          <label
            htmlFor="device-search"
            className="mb-3 block text-sm font-semibold text-[#dcebef]"
          >
            Search by phone name or model
          </label>

          <div className="flex items-center rounded-2xl border-2 border-[#dce8f5] bg-[#ffffff] px-4 shadow-sm transition focus-within:border-[#087bff] focus-within:ring-4 focus-within:ring-[#087bff]/10">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5 shrink-0 text-[#91a0b3]"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>

            <input
              id="device-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="e.g. Tecno Spark 40, Samsung S24..."
              autoComplete="off"
              className="h-14 w-full bg-transparent px-3 text-base text-[#10213a] outline-none placeholder:text-[#91a0b3]"
            />

            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="shrink-0 rounded-lg px-3 py-2 text-sm font-semibold text-[#087bff] hover:bg-[#eaf4ff]"
              >
                Clear
              </button>
            )}
          </div>

          <p className="mt-3 text-sm text-[#8191a5]">
            Start typing to find matching phones. Enter at least 2 characters.
          </p>
        </div>

        <div className="mt-9 max-w-3xl" aria-live="polite">
          {loading && (
            <div className="rounded-2xl border border-[#cfe3fa] bg-[#edf6ff] p-5 text-sm font-medium text-[#087bff]">
              Searching the device database...
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl border border-red-900/60 bg-red-950/30 p-5 text-sm text-red-300">
              {error} Please try again.
            </div>
          )}

          {!loading && !error && query.trim().length >= 2 && searched && (
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-bold text-[#10213a]">
                Search results
              </h2>
              <span className="text-sm text-[#8191a5]">
                {results.length} matching records shown
              </span>
            </div>
          )}

          {!loading && !error && searched && results.length === 0 && (
            <div className="rounded-2xl border border-[#dce8f5] bg-[#f7faff] p-7">
              <h2 className="font-bold text-[#10213a]">
                No matching phone found
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#718198]">
                Check the spelling or try another model name. You can also
                enter your phone manually in the generator.
              </p>
              <Link
                href="/generator"
                className="mt-5 inline-flex rounded-xl bg-[#087bff] px-5 py-3 text-sm font-black text-[#ffffff] transition hover:bg-[#0564dc]"
              >
                Enter phone manually
              </Link>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {results.map((device) => (
              <Link
                key={device.slug}
                href={`/generator?device=${encodeURIComponent(device.slug)}`}
                className="group rounded-2xl border border-[#dce8f5] bg-[#ffffff] p-5 transition hover:border-[#087bff] hover:shadow-lg hover:shadow-[#087bff]/5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-bold text-[#10213a] group-hover:text-[#087bff]">
                      {device.name}
                    </h3>
                    <p className="mt-2 break-all text-xs leading-5 text-[#8191a5]">
                      Model record: {device.slug}
                    </p>
                  </div>

                  <span className="shrink-0 rounded-full bg-[#eaf4ff] px-3 py-1 text-xs font-bold text-[#087bff]">
                    Select
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-14 max-w-3xl rounded-2xl border border-[#dce8f5] bg-[#f7faff] p-6">
          <h2 className="font-bold text-[#10213a]">
            Can't find your phone?
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#718198]">
            You can enter a custom phone model in the generator. Missing
            specifications will not be guessed or presented as verified.
          </p>
          <Link
            href="/generator"
            className="mt-4 inline-flex font-bold text-[#087bff] hover:text-[#0564dc]"
          >
            Open sensitivity generator →
          </Link>
        </div>

        {source && (
          <p className="mt-8 max-w-3xl text-xs leading-6 text-[#8191a5]">
            {source.attribution}.{" "}
            <a
              href={source.projectUrl}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#087bff] hover:underline"
            >
              {source.name} project
            </a>
            {" · "}
            <a
              href={source.licenseUrl}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#087bff] hover:underline"
            >
              {source.license}
            </a>
          </p>
        )}
      </section>
    </main>
  );
}
