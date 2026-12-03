"use client";

import { useState } from "react";

type Profile = {
  General: number;
  "Red Dot": number;
  "2X Scope": number;
  "4X Scope": number;
  "Sniper Scope": number;
  "Free Look": number;
};

const initialProfile: Profile = {
  General: 180,
  "Red Dot": 170,
  "2X Scope": 160,
  "4X Scope": 150,
  "Sniper Scope": 90,
  "Free Look": 120,
};

export default function GeneratorPage() {
  const [platform, setPlatform] = useState("Android");
  const [device, setDevice] = useState("");
  const [fingers, setFingers] = useState("3");
  const [gyro, setGyro] = useState("No");
  const [style, setStyle] = useState("Balanced");
  const [profile, setProfile] = useState<Profile | null>(null);

  function generateProfile() {
    const adjustment = style === "Fast" ? 10 : style === "Precise" ? -10 : 0;
    const gyroAdjustment = gyro === "Yes" ? -5 : 0;
    const fingerAdjustment = fingers === "2" ? -5 : fingers === "4+" ? 5 : 0;

    const result = Object.fromEntries(
      Object.entries(initialProfile).map(([name, value]) => [
        name,
        Math.max(0, Math.min(200, value + adjustment + gyroAdjustment + fingerAdjustment)),
      ])
    ) as Profile;

    setProfile(result);
  }

  function updateValue(name: keyof Profile, value: number) {
    setProfile((current) =>
      current ? { ...current, [name]: value } : current
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 text-center">
          <span className="rounded-full bg-blue-100 px-4 py-2 text-xs font-bold tracking-wider text-blue-700">
            UXIT SENSI ENGINE
          </span>
          <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">
            Sensitivity <span className="text-[#087BFF]">Generator.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            Tell us about your phone and gameplay preferences to create an
            adjustable Free Fire starting profile.
          </p>
        </div>

        <div className="grid gap-7 lg:grid-cols-2">
          <section className="rounded-3xl border border-blue-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-extrabold">Your device</h2>
            <p className="mt-2 text-sm text-slate-500">
              Select your platform and enter your phone model.
            </p>

            <label className="mt-7 block text-sm font-bold">Platform</label>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {["Android", "iPhone"].map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    setPlatform(item);
                    setProfile(null);
                  }}
                  className={`rounded-xl border p-4 font-bold transition ${
                    platform === item
                      ? "border-[#087BFF] bg-blue-50 text-[#087BFF]"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <label htmlFor="device" className="mt-6 block text-sm font-bold">
              Phone model
            </label>
            <input
              id="device"
              value={device}
              onChange={(event) => {
                setDevice(event.target.value);
                setProfile(null);
              }}
              placeholder={platform === "Android" ? "e.g. Tecno Spark 40" : "e.g. iPhone 15"}
              className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 outline-none focus:border-[#087BFF] focus:ring-2 focus:ring-blue-100"
            />

            <label className="mt-6 block text-sm font-bold">Finger layout</label>
            <select
              value={fingers}
              onChange={(event) => setFingers(event.target.value)}
              className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 outline-none focus:border-[#087BFF]"
            >
              <option value="2">2 fingers</option>
              <option value="3">3 fingers</option>
              <option value="4+">4 or more fingers</option>
            </select>

            <label className="mt-6 block text-sm font-bold">Gyroscope</label>
            <select
              value={gyro}
              onChange={(event) => setGyro(event.target.value)}
              className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 outline-none focus:border-[#087BFF]"
            >
              <option>No</option>
              <option>Yes</option>
            </select>

            <label className="mt-6 block text-sm font-bold">Gameplay style</label>
            <select
              value={style}
              onChange={(event) => setStyle(event.target.value)}
              className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 outline-none focus:border-[#087BFF]"
            >
              <option>Balanced</option>
              <option>Fast</option>
              <option>Precise</option>
            </select>

            <button
              onClick={generateProfile}
              disabled={!device.trim()}
              className="mt-8 w-full rounded-xl bg-[#087BFF] px-5 py-4 font-extrabold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Generate My Starting Profile →
            </button>
          </section>

          <section className="rounded-3xl border border-blue-100 bg-white p-6 shadow-sm sm:p-8">
            <span className="text-xs font-bold tracking-widest text-[#087BFF]">
              YOUR RESULTS
            </span>
            <h2 className="mt-3 text-2xl font-black">Sensitivity profile</h2>
            <p className="mt-2 text-sm text-slate-500">
              {profile
                ? `${device} · ${platform}`
                : "Your generated settings will appear here."}
            </p>

            {profile ? (
              <>
                <div className="mt-6 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                  AI-generated experimental starting suggestions. These values
                  are not verified device tests or player research. Adjust and
                  test them in the game.
                </div>

                <div className="mt-7 space-y-6">
                  {(Object.entries(profile) as [keyof Profile, number][]).map(
                    ([name, value]) => (
                      <div key={name}>
                        <div className="mb-2 flex justify-between text-sm font-bold">
                          <label htmlFor={`setting-${name}`}>{name}</label>
                          <span className="text-[#087BFF]">{value}</span>
                        </div>
                        <input
                          id={`setting-${name}`}
                          type="range"
                          min="0"
                          max="200"
                          value={value}
                          onChange={(event) =>
                            updateValue(name, Number(event.target.value))
                          }
                          className="w-full accent-[#087BFF]"
                        />
                      </div>
                    )
                  )}
                </div>

                <button
                  onClick={() => {
                    const text = Object.entries(profile)
                      .map(([name, value]) => `${name}: ${value}`)
                      .join("\n");
                    void navigator.clipboard?.writeText(
                      `UXIT SENSI - ${device}\n${text}`
                    );
                  }}
                  className="mt-8 w-full rounded-xl border border-[#087BFF] px-5 py-4 font-bold text-[#087BFF] hover:bg-blue-50"
                >
                  Copy My Settings
                </button>
              </>
            ) : (
              <div className="mt-8 flex min-h-64 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-100 bg-blue-50/50 p-6 text-center">
                <span className="text-5xl">✦</span>
                <h3 className="mt-4 font-bold">Ready when you are</h3>
                <p className="mt-2 max-w-xs text-sm text-slate-500">
                  Complete your device and gameplay details, then generate
                  your starting profile.
                </p>
              </div>
            )}
          </section>
        </div>

        <p className="mt-8 text-center text-xs leading-6 text-slate-500">
          UXIT SENSI provides adjustable starting suggestions, not guaranteed
          headshots or verified competitive settings.
        </p>
      </div>
    </main>
  );
}
