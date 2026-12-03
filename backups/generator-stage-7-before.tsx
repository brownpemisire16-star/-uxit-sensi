"use client";

import { useEffect, useMemo, useState } from "react";

type PhoneResult = {
  slug: string;
  name: string;
  url?: string;
};

type DeviceRecord = {
  slug?: string;
  name?: string;
  brand?: { name?: string };
  ram_gb?: number | null;
  soc?: unknown;
  display?: Record<string, unknown>;
  release_date?: string | null;
  verified?: boolean;
  source_urls?: string[];
};

type Settings = {
  general: number;
  redDot: number;
  scope2x: number;
  scope4x: number;
  sniper: number;
  freeLook: number;
};

function readable(value: unknown): string {
  if (value === null || value === undefined || value === "") return "";
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }
  if (typeof value === "object") {
    const item = value as Record<string, unknown>;
    if (typeof item.name === "string") return item.name;
    if (typeof item.model === "string") return item.model;
    if (typeof item.value === "string" || typeof item.value === "number") {
      return String(item.value);
    }
  }
  return "";
}

export default function GeneratorPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PhoneResult[]>([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [searchError, setSearchError] = useState("");

  const [selectedDevice, setSelectedDevice] = useState<DeviceRecord | null>(null);
  const [customDevice, setCustomDevice] = useState("");
  const [loadingDevice, setLoadingDevice] = useState(false);
  const [deviceError, setDeviceError] = useState("");

  const [ram, setRam] = useState("Not sure");
  const [refreshRate, setRefreshRate] = useState("Not sure");
  const [fingers, setFingers] = useState("3");
  const [gyro, setGyro] = useState("No");
  const [style, setStyle] = useState("Balanced");
  const [aim, setAim] = useState("Precise");

  const [settings, setSettings] = useState<Settings | null>(null);

  const deviceName = selectedDevice?.name || customDevice;
  const searchTerm = query.trim();

  useEffect(() => {
    if (searchTerm.length < 2 || selectedDevice || customDevice) {
      setResults([]);
      setLoadingSearch(false);
      setSearchError("");
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setLoadingSearch(true);
      setSearchError("");

      try {
        const response = await fetch(
          `/api/devices?q=${encodeURIComponent(searchTerm)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Phone search is temporarily unavailable.");
        }

        const data = await response.json();
        setResults(Array.isArray(data.results) ? data.results : []);
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          setSearchError("Could not search the phone database. Try again.");
          setResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingSearch(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchTerm, selectedDevice, customDevice]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("device");

    if (!slug || !/^[a-zA-Z0-9-]+$/.test(slug)) return;
    const deviceSlug = slug;

    const controller = new AbortController();

    async function loadLinkedDevice() {
      setLoadingDevice(true);
      setDeviceError("");
      setSearchError("");

      try {
        const response = await fetch(
          `/api/devices/${encodeURIComponent(deviceSlug)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Device details could not be loaded.");
        }

        const details: DeviceRecord = await response.json();

        if (controller.signal.aborted) return;

        setSelectedDevice(details);
        setQuery(details.name || deviceSlug);
        setCustomDevice("");
        setResults([]);
        setSettings(null);

        if (details.ram_gb) {
          setRam(`${details.ram_gb} GB`);
        } else {
          setRam("Not sure");
        }

        const display = details.display || {};
        const hz =
          display.refresh_rate_hz ??
          display.refresh_rate ??
          display.refreshRate;

        if (hz) {
          const rate = String(hz);
          setRefreshRate(
            rate.toLowerCase().includes("hz") ? rate : `${rate} Hz`
          );
        } else {
          setRefreshRate("Not sure");
        }
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          setDeviceError(
            "The selected phone could not be loaded. Search for it again below."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingDevice(false);
        }
      }
    }

    loadLinkedDevice();

    return () => controller.abort();
  }, []);

  async function chooseDevice(device: PhoneResult) {
    setQuery(device.name);
    setResults([]);
    setSearchError("");
    setDeviceError("");
    setSelectedDevice(null);
    setCustomDevice("");
    setSettings(null);
    setLoadingDevice(true);

    try {
      const response = await fetch(
        `/api/devices/${encodeURIComponent(device.slug)}`
      );

      if (!response.ok) {
        throw new Error("Device details could not be loaded.");
      }

      const details: DeviceRecord = await response.json();
      setSelectedDevice(details);

      if (details.ram_gb) {
        const ramValue = `${details.ram_gb} GB`;
        setRam(ramValue);
      } else {
        setRam("Not sure");
      }

      const display = details.display || {};
      const hz =
        display.refresh_rate_hz ??
        display.refresh_rate ??
        display.refreshRate;

      if (hz) {
        const rate = `${Number(hz)} Hz`;
        setRefreshRate(rate);
      } else {
        setRefreshRate("Not sure");
      }
    } catch {
      setDeviceError(
        "The model was found, but its specifications could not be loaded. You can still use it as a custom entry."
      );
      setCustomDevice(device.name);
    } finally {
      setLoadingDevice(false);
    }
  }

  function useCustomDevice() {
    const name = query.trim();
    if (!name) return;

    setSelectedDevice(null);
    setCustomDevice(name);
    setResults([]);
    setSearchError("");
    setDeviceError("");
    setSettings(null);
  }

  function generateSensi() {
    if (!deviceName) return;

    let base = 175;

    if (ram === "4 GB") base -= 8;
    if (ram === "6 GB") base -= 3;
    if (ram === "8 GB") base += 3;
    if (ram === "12 GB") base += 6;
    if (refreshRate === "90 Hz") base += 3;
    if (refreshRate === "120 Hz") base += 7;
    if (refreshRate === "144 Hz") base += 9;
    if (fingers === "2") base -= 5;
    if (fingers === "4") base += 5;
    if (fingers === "5") base += 7;
    if (gyro === "Yes") base -= 10;
    if (style === "Aggressive") base += 8;
    if (style === "Steady") base -= 7;
    if (aim === "Fast drag") base += 7;
    if (aim === "Precise") base -= 4;

    const clamp = (value: number) =>
      Math.max(0, Math.min(200, Math.round(value)));

    setSettings({
      general: clamp(base),
      redDot: clamp(base - 12),
      scope2x: clamp(base - 25),
      scope4x: clamp(base - 39),
      sniper: clamp(base - 65),
      freeLook: clamp(base - 5),
    });
  }

  const settingRows: { key: keyof Settings; label: string }[] = [
    { key: "general", label: "General" },
    { key: "redDot", label: "Red Dot" },
    { key: "scope2x", label: "2X Scope" },
    { key: "scope4x", label: "4X Scope" },
    { key: "sniper", label: "Sniper Scope" },
    { key: "freeLook", label: "Free Look" },
  ];

  const deviceSpecs = useMemo(() => {
    if (!selectedDevice) return [];

    const display = selectedDevice.display || {};
    const specs = [
      ["Brand", selectedDevice.brand?.name],
      ["RAM", selectedDevice.ram_gb ? `${selectedDevice.ram_gb} GB` : ""],
      ["Processor", readable(selectedDevice.soc)],
      ["Display", readable(display.type)],
      ["Screen size", display.size_inches ? `${display.size_inches} inches` : ""],
      ["Resolution", readable(display.resolution)],
      [
        "Refresh rate",
        display.refresh_rate_hz
          ? `${readable(display.refresh_rate_hz)} Hz`
          : readable(display.refresh_rate),
      ],
      ["Release date", selectedDevice.release_date],
    ];

    return specs.filter((item) => item[1]);
  }, [selectedDevice]);

  function copySettings() {
    if (!settings) return;

    const text = settingRows
      .map((row) => `${row.label}: ${settings[row.key]}`)
      .join("\n");

    navigator.clipboard?.writeText(text);
  }

  return (
    <main className="min-h-screen bg-white px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-blue-600">
            UXIT SENSI
          </p>
          <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
            Sensitivity Generator
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
            Search for your phone, choose your gameplay preferences and
            generate a starting sensitivity profile for Free Fire.
          </p>
        </div>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-6">
            <label className="mb-2 block text-sm font-bold">
              Search your phone model
            </label>

            <div className="relative">
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSelectedDevice(null);
                  setCustomDevice("");
                  setSettings(null);
                  setDeviceError("");
                }}
                placeholder="Type a model name, e.g. Tecno Spark 40..."
                className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />

              {loadingSearch && (
                <p className="mt-2 text-xs text-blue-600">
                  Searching international phone database...
                </p>
              )}

              {searchError && (
                <p className="mt-2 text-xs text-red-600">{searchError}</p>
              )}

              {searchTerm.length === 1 && (
                <p className="mt-2 text-xs text-slate-400">
                  Type at least 2 characters to search.
                </p>
              )}

              {results.length > 0 && (
                <div className="absolute z-20 mt-2 max-h-72 w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  {results.map((device) => (
                    <button
                      key={device.slug}
                      type="button"
                      onClick={() => chooseDevice(device)}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-sm hover:bg-blue-50"
                    >
                      <span className="font-semibold">{device.name}</span>
                      <span className="text-xs text-slate-400">
                        Select model
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {searchTerm.length >= 2 &&
                !loadingSearch &&
                !searchError &&
                results.length === 0 &&
                !selectedDevice &&
                !customDevice && (
                  <div className="mt-2 rounded-xl border border-slate-200 bg-white p-3">
                    <p className="text-sm text-slate-500">
                      No matching model found in the database.
                    </p>
                    <button
                      type="button"
                      onClick={useCustomDevice}
                      className="mt-2 text-sm font-bold text-blue-600 hover:underline"
                    >
                      Use “{searchTerm}” as a custom device
                    </button>
                  </div>
                )}
            </div>

            {loadingDevice && (
              <p className="mt-3 text-sm text-blue-600">
                Loading device specifications...
              </p>
            )}

            {deviceError && (
              <p className="mt-3 text-xs text-amber-700">{deviceError}</p>
            )}

            {deviceName && !loadingDevice && (
              <div className="mt-3 rounded-xl bg-blue-50 p-3 text-sm">
                <p>
                  <span className="font-semibold text-blue-700">
                    Selected device:
                  </span>{" "}
                  {deviceName}
                </p>

                {selectedDevice && (
                  <>
                    <p className="mt-1 text-xs text-slate-500">
                      Database record ·{" "}
                      {selectedDevice.verified
                        ? "Marked verified by source"
                        : "Not marked verified by source"}
                    </p>

                    {deviceSpecs.length > 0 && (
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        {deviceSpecs.map(([label, value]) => (
                          <div
                            key={label}
                            className="rounded-lg bg-white p-2"
                          >
                            <p className="text-xs text-slate-400">{label}</p>
                            <p className="mt-1 break-words text-xs font-bold text-slate-700">
                              {value}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedDevice.source_urls?.length ? (
                      <a
                        href={selectedDevice.source_urls[0]}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-block text-xs text-blue-600 underline"
                      >
                        View device source
                      </a>
                    ) : null}
                  </>
                )}

                {customDevice && (
                  <p className="mt-1 text-xs text-slate-500">
                    Custom entry · specifications have not been verified.
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-bold">RAM</label>
              <select
                value={ram}
                onChange={(event) => setRam(event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
              >
                <option>Not sure</option>
                <option>2 GB</option>
                <option>3 GB</option>
                <option>4 GB</option>
                <option>6 GB</option>
                <option>8 GB</option>
                <option>12 GB</option>
                <option>16 GB</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold">
                Screen refresh rate
              </label>
              <select
                value={refreshRate}
                onChange={(event) => setRefreshRate(event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
              >
                <option>Not sure</option>
                <option>60 Hz</option>
                <option>90 Hz</option>
                <option>120 Hz</option>
                <option>144 Hz</option>
                <option>165 Hz</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold">
                Number of fingers
              </label>
              <select
                value={fingers}
                onChange={(event) => setFingers(event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="2">2 fingers</option>
                <option value="3">3 fingers</option>
                <option value="4">4 fingers</option>
                <option value="5">5 fingers</option>
                <option value="6">6 fingers</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold">
                Do you use gyroscope?
              </label>
              <select
                value={gyro}
                onChange={(event) => setGyro(event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
              >
                <option>No</option>
                <option>Yes</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold">
                Gameplay style
              </label>
              <select
                value={style}
                onChange={(event) => setStyle(event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
              >
                <option>Balanced</option>
                <option>Aggressive</option>
                <option>Steady</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold">
                Aim preference
              </label>
              <select
                value={aim}
                onChange={(event) => setAim(event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm outline-none focus:border-blue-500"
              >
                <option>Precise</option>
                <option>Fast drag</option>
                <option>Balanced</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={generateSensi}
            disabled={!deviceName || loadingDevice}
            className="w-full rounded-2xl bg-blue-600 px-5 py-4 text-sm font-black tracking-wider text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            GENERATE SENSI
          </button>
        </section>

        {settings && (
          <section className="mt-6 rounded-3xl border border-blue-100 bg-blue-50/50 p-5 sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                Your starting profile
              </p>
              <h2 className="mt-1 text-2xl font-black">{deviceName}</h2>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Experimental algorithm-generated values. These are starting
                suggestions, not verified device-specific settings.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {settingRows.map((row) => (
                <div
                  key={row.key}
                  className="rounded-2xl border border-blue-100 bg-white p-4"
                >
                  <p className="text-xs font-semibold text-slate-500">
                    {row.label}
                  </p>
                  <p className="mt-2 text-3xl font-black text-blue-600">
                    {settings[row.key]}
                  </p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-500"
                      style={{ width: `${(settings[row.key] / 200) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={copySettings}
              className="mt-5 w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-sm font-bold text-blue-700 hover:bg-blue-50"
            >
              COPY SENSITIVITY SETTINGS
            </button>
          </section>
        )}

        <p className="mx-auto mt-6 max-w-xl text-center text-xs leading-5 text-slate-400">
          Phone catalogue data is provided by TechAPI and may be incomplete.
          Missing specifications are not guessed. Sensitivity results are
          experimental recommendations to test and adjust in-game. UXIT SENSI
          does not guarantee headshots or improved performance.
        </p>
      </div>
    </main>
  );
}
