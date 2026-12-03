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
    <main className="min-h-screen bg-white text-slate-900">
      <section className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="max-w-3xl">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
            Global device directory
          </p>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Find your exact phone.
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
            Search smartphone models from manufacturers around the world.
            Select the exact model variant to continue to your Free Fire
            sensitivity setup.
          </p>
        </div>

        <div className="mt-10 max-w-3xl">
          <label
            htmlFor="device-search"
            className="mb-3 block text-sm font-semibold text-slate-800"
          >
            Search by phone name or model
          </label>

          <div className="flex items-center rounded-2xl border-2 border-slate-200 bg-white px-4 shadow-sm transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5 shrink-0 text-slate-400"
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
              className="h-14 w-full bg-transparent px-3 text-base text-slate-900 outline-none placeholder:text-slate-400"
            />

            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="shrink-0 rounded-lg px-3 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50"
              >
                Clear
              </button>
            )}
          </div>

          <p className="mt-3 text-sm text-slate-500">
            Start typing to find matching phones. Enter at least 2 characters.
          </p>
        </div>

        <div className="mt-9 max-w-3xl" aria-live="polite">
          {loading && (
            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 text-sm font-medium text-blue-700">
              Searching the device database...
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              {error} Please try again.
            </div>
          )}

          {!loading && !error && query.trim().length >= 2 && searched && (
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-bold text-slate-900">
                Search results
              </h2>
              <span className="text-sm text-slate-500">
                {results.length} matching records shown
              </span>
            </div>
          )}

          {!loading && !error && searched && results.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-7">
              <h2 className="font-bold text-slate-900">
                No matching phone found
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Check the spelling or try another model name. You can also
                enter your phone manually in the generator.
              </p>
              <Link
                href="/generator"
                className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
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
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-400 hover:shadow-lg hover:shadow-blue-100"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 group-hover:text-blue-700">
                      {device.name}
                    </h3>
                    <p className="mt-2 break-all text-xs leading-5 text-slate-500">
                      Model record: {device.slug}
                    </p>
                  </div>

                  <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                    Select
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-14 max-w-3xl rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <h2 className="font-bold text-slate-900">
            Can't find your phone?
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            You can enter a custom phone model in the generator. Missing
            specifications will not be guessed or presented as verified.
          </p>
          <Link
            href="/generator"
            className="mt-4 inline-flex font-bold text-blue-600 hover:text-blue-800"
          >
            Open sensitivity generator →
          </Link>
        </div>

        {source && (
          <p className="mt-8 max-w-3xl text-xs leading-6 text-slate-500">
            {source.attribution}.{" "}
            <a
              href={source.projectUrl}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-blue-600 hover:underline"
            >
              {source.name} project
            </a>
            {" · "}
            <a
              href={source.licenseUrl}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-blue-600 hover:underline"
            >
              {source.license}
            </a>
          </p>
        )}
      </section>
    </main>
  );
}
