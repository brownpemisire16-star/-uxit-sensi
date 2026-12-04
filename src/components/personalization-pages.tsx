"use client";

import { useEffect, useState } from "react";

type RecordItem = {
  id: string;
  createdAt: string;
  deviceName: string;
  system?: string;
  ram?: string;
  storage?: string;
  refreshRate?: string;
  fireButtonSize?: string;
  preferences?: Record<string, string>;
  settings?: Record<string, number>;
  origin?: string;
  profileType?: string | null;
};

const SAVED_KEY = "uxit-sensi.saved.v1";
const HISTORY_KEY = "uxit-sensi.history.v1";
const PREFS_KEY = "uxit-sensi.preferences.v1";

export default function PersonalizationPage({
  mode,
}: {
  mode: "saved" | "profile";
}) {
  const [saved, setSaved] = useState<RecordItem[]>([]);
  const [history, setHistory] = useState<RecordItem[]>([]);
  const [preferences, setPreferences] = useState<Record<string, unknown>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setSaved(JSON.parse(localStorage.getItem(SAVED_KEY) || "[]"));
      setHistory(JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"));
      setPreferences(JSON.parse(localStorage.getItem(PREFS_KEY) || "{}"));
    } catch {
      setSaved([]);
      setHistory([]);
      setPreferences({});
    }
    setReady(true);
  }, []);

  function deleteSaved(id: string) {
    const next = saved.filter((item) => item.id !== id);
    setSaved(next);
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  }

  function clearHistory() {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  }

  function formatDate(value: string) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
  }

  if (!ready) {
    return <main className="mx-auto min-h-screen max-w-5xl px-4 py-12 text-[#91a7b0]">Loading your personal data...</main>;
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-10 text-white sm:px-6">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#20d9e8]">
          UXIT SENSI · PERSONALISATION
        </p>
        <h1 className="mt-2 text-3xl font-black">
          {mode === "saved" ? "Saved Configurations" : "My Profile"}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#91a7b0]">
          {mode === "saved"
            ? "Keep useful sensitivity configurations and return to them whenever you need."
            : "Your device preferences and recent sensitivity generation activity."}
        </p>
      </div>

      {mode === "saved" ? (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-black">Saved profiles ({saved.length})</h2>
            <a href="/generator" className="rounded-xl bg-[#20d9e8] px-4 py-2 text-xs font-black text-[#061216]">
              CREATE CONFIG
            </a>
          </div>

          {saved.length === 0 ? (
            <div className="rounded-2xl border border-[#294b56] bg-[#10252d]/50 p-6">
              <p className="font-bold">No saved configurations yet.</p>
              <p className="mt-2 text-sm text-[#91a7b0]">Generate a profile, then choose SAVE CONFIGURATION.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {saved.map((item) => (
                <article key={item.id} className="rounded-2xl border border-[#294b56] bg-[#10252d]/60 p-5">
                  <h3 className="text-lg font-black">{item.deviceName}</h3>
                  <p className="mt-1 text-xs text-[#91a7b0]">{formatDate(item.createdAt)}</p>
                  <p className="mt-3 text-xs text-[#b2c3ca]">
                    {item.system || "Device"} · {item.ram || "RAM not specified"} RAM · {item.refreshRate || "Refresh rate not specified"}
                  </p>
                  {item.settings && (
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      {Object.entries(item.settings).map(([key, value]) => (
                        <div key={key} className="rounded-lg bg-[#111d25] p-2">
                          <p className="text-[10px] text-[#91a7b0]">{key}</p>
                          <p className="text-lg font-black text-[#20d9e8]">{value}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  <button onClick={() => deleteSaved(item.id)} className="mt-4 rounded-lg border border-red-400/40 px-3 py-2 text-xs font-bold text-red-300">
                    DELETE PROFILE
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          <section className="rounded-2xl border border-[#294b56] bg-[#10252d]/60 p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-black">My gaming preferences</h2>
              <a href="/generator" className="rounded-xl bg-[#20d9e8] px-4 py-2 text-xs font-black text-[#061216]">
                EDIT PREFERENCES
              </a>
            </div>
            {Object.keys(preferences).length === 0 ? (
              <p className="mt-3 text-sm text-[#91a7b0]">Your preferences will appear here after you use the generator.</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {Object.entries(preferences)
                  .filter(([key, value]) => key !== "selectedDevice" && value !== "" && value !== null && value !== undefined)
                  .map(([key, value]) => (
                    <div key={key} className="rounded-xl bg-[#111d25] p-3">
                      <p className="text-xs capitalize text-[#91a7b0]">{key.replace(/([A-Z])/g, " $1")}</p>
                      <p className="mt-1 break-words text-sm font-bold">{String(value)}</p>
                    </div>
                  ))}
              </div>
            )}
          </section>

          <section className="mt-8">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-black">Generation history ({history.length})</h2>
              {history.length > 0 && (
                <button onClick={clearHistory} className="text-xs font-bold text-red-300">CLEAR HISTORY</button>
              )}
            </div>
            {history.length === 0 ? (
              <div className="rounded-2xl border border-[#294b56] bg-[#10252d]/50 p-6 text-sm text-[#91a7b0]">
                Your generated configurations will appear here automatically.
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((item) => (
                  <article key={item.id} className="rounded-xl border border-[#294b56] bg-[#10252d]/50 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold">{item.deviceName}</h3>
                        <p className="mt-1 text-xs text-[#91a7b0]">{formatDate(item.createdAt)}</p>
                      </div>
                      <span className="rounded-full bg-[#173943] px-3 py-1 text-[10px] font-bold text-[#20d9e8]">
                        {item.origin === "database" ? "DATABASE PROFILE" : "EXPERIMENTAL"}
                      </span>
                    </div>
                    {item.settings && (
                      <p className="mt-3 text-xs text-[#b2c3ca]">
                        General {item.settings.general} · Red Dot {item.settings.redDot} · 2X {item.settings.scope2x} · 4X {item.settings.scope4x} · Sniper {item.settings.sniper} · Free Look {item.settings.freeLook}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <p className="mt-8 rounded-xl border border-[#294b56] bg-[#111d25] p-4 text-xs leading-5 text-[#91a7b0]">
        Your data is stored in this browser on this device. It is not synced to an account or another device. Clearing browser data may erase saved profiles, history and preferences.
      </p>
    </main>
  );
}
