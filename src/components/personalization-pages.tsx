"use client";

import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";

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

type PlayerProfile = {
  displayName: string;
  avatar: string;
  playerId: string;
  region: string;
  platform: string;
  gameMode: string;
  bio: string;
};

const SAVED_KEY = "uxit-sensi.saved.v1";
const HISTORY_KEY = "uxit-sensi.history.v1";
const PREFS_KEY = "uxit-sensi.preferences.v1";
const PROFILE_KEY = "uxit-sensi.profile.v1";

const DEFAULT_PROFILE: PlayerProfile = {
  displayName: "Free Fire Player",
  avatar: "🎮",
  playerId: "",
  region: "Middle East",
  platform: "Android",
  gameMode: "Battle Royale",
  bio: "",
};

const AVATARS = ["🎮", "🔥", "⚡", "🎯", "👑", "🐉", "🚀", "🦅", "💎", "🏆"];

function readArray<T>(key: string): T[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleString();
}

function Panel({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#d5e2f0] bg-[#edf6ff]/60 p-5">
      <h2 className="text-lg font-black">{title}</h2>
      {description && (
        <p className="mt-1 text-sm leading-6 text-[#718198]">{description}</p>
      )}
      <div className="mt-4">{children}</div>
    </section>
  );
}

const fieldClass =
  "mt-2 w-full rounded-xl border border-[#d5e2f0] bg-[#0b171e] px-3 py-3 text-sm text-white outline-none transition focus:border-[#087bff]";

const labelClass = "block text-xs font-bold text-[#a9bdc5]";

const primaryButton =
  "rounded-xl bg-[#087bff] px-4 py-3 text-xs font-black text-[#ffffff] transition hover:bg-[#0564dc] disabled:opacity-50";

const secondaryButton =
  "rounded-xl border border-[#35515c] bg-[#142832] px-4 py-3 text-xs font-bold text-white transition hover:border-[#087bff]";

export default function PersonalizationPage({
  mode,
}: {
  mode: "saved" | "profile";
}) {
  const [saved, setSaved] = useState<RecordItem[]>([]);
  const [history, setHistory] = useState<RecordItem[]>([]);
  const [preferences, setPreferences] = useState<Record<string, unknown>>({});
  const [profile, setProfile] = useState<PlayerProfile>(DEFAULT_PROFILE);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSaved(readArray<RecordItem>(SAVED_KEY));
    setHistory(readArray<RecordItem>(HISTORY_KEY));

    try {
      const storedPreferences = JSON.parse(
        localStorage.getItem(PREFS_KEY) || "{}"
      );
      setPreferences(
        storedPreferences &&
          typeof storedPreferences === "object" &&
          !Array.isArray(storedPreferences)
          ? storedPreferences
          : {}
      );

      const storedProfile = JSON.parse(
        localStorage.getItem(PROFILE_KEY) || "{}"
      );

      setProfile({
        ...DEFAULT_PROFILE,
        ...(storedProfile &&
        typeof storedProfile === "object" &&
        !Array.isArray(storedProfile)
          ? storedProfile
          : {}),
      });
    } catch {
      setPreferences({});
      setProfile(DEFAULT_PROFILE);
    }

    setReady(true);
  }, []);

  function deleteSaved(id: string) {
    const next = saved.filter((item) => item.id !== id);
    setSaved(next);
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  }

  function clearHistory() {
    if (!window.confirm("Clear your generation history?")) return;
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
    setMessage("Generation history cleared.");
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = {
      ...profile,
      displayName: profile.displayName.trim() || "Free Fire Player",
      playerId: profile.playerId.trim(),
      bio: profile.bio.trim(),
    };

    setProfile(next);
    localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
    setMessage("Your player profile has been saved.");
  }

  function exportBackup() {
    const backup = {
      app: "UXIT SENSI",
      version: 1,
      exportedAt: new Date().toISOString(),
      data: {
        profile: JSON.parse(localStorage.getItem(PROFILE_KEY) || "{}"),
        preferences: JSON.parse(localStorage.getItem(PREFS_KEY) || "{}"),
        saved: readArray<RecordItem>(SAVED_KEY),
        history: readArray<RecordItem>(HISTORY_KEY),
      },
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `uxit-sensi-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setMessage("Your backup file has been prepared.");
  }

  async function importBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const backup = JSON.parse(await file.text());

      if (
        backup?.app !== "UXIT SENSI" ||
        !backup.data ||
        typeof backup.data !== "object"
      ) {
        throw new Error("This is not a valid UXIT SENSI backup.");
      }

      if (!window.confirm(
        "Import this backup? Your current profile, preferences, saved configurations and history will be replaced."
      )) {
        event.target.value = "";
        return;
      }

      const data = backup.data;
      const importedProfile = {
        ...DEFAULT_PROFILE,
        ...(data.profile &&
        typeof data.profile === "object" &&
        !Array.isArray(data.profile)
          ? data.profile
          : {}),
      };

      const importedPreferences =
        data.preferences &&
        typeof data.preferences === "object" &&
        !Array.isArray(data.preferences)
          ? data.preferences
          : {};

      const importedSaved = Array.isArray(data.saved) ? data.saved : [];
      const importedHistory = Array.isArray(data.history)
        ? data.history
        : [];

      localStorage.setItem(PROFILE_KEY, JSON.stringify(importedProfile));
      localStorage.setItem(PREFS_KEY, JSON.stringify(importedPreferences));
      localStorage.setItem(SAVED_KEY, JSON.stringify(importedSaved));
      localStorage.setItem(HISTORY_KEY, JSON.stringify(importedHistory));

      setProfile(importedProfile);
      setPreferences(importedPreferences);
      setSaved(importedSaved);
      setHistory(importedHistory);
      setMessage("Backup imported successfully.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not import this backup."
      );
    }

    event.target.value = "";
  }

  function resetProfile() {
    if (!window.confirm("Reset your player profile to its default values?")) {
      return;
    }

    setProfile(DEFAULT_PROFILE);
    localStorage.setItem(PROFILE_KEY, JSON.stringify(DEFAULT_PROFILE));
    setMessage("Player profile reset. Your saved configurations were kept.");
  }

  function clearAllPersonalData() {
    if (
      !window.confirm(
        "This will permanently clear your UXIT SENSI profile, preferences, saved configurations and generation history from this browser. Continue?"
      )
    ) {
      return;
    }

    localStorage.removeItem(PROFILE_KEY);
    localStorage.removeItem(PREFS_KEY);
    localStorage.removeItem(SAVED_KEY);
    localStorage.removeItem(HISTORY_KEY);

    setProfile(DEFAULT_PROFILE);
    setPreferences({});
    setSaved([]);
    setHistory([]);
    setMessage("Your UXIT SENSI personal data has been cleared.");
  }

  if (!ready) {
    return (
      <main className="mx-auto min-h-screen max-w-5xl px-4 py-12 text-[#718198]">
        Loading your personal data...
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-10 text-white sm:px-6">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#087bff]">
          UXIT SENSI · PERSONALISATION
        </p>
        <h1 className="mt-2 text-3xl font-black">
          {mode === "saved" ? "Saved Configurations" : "Player Profile"}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#718198]">
          {mode === "saved"
            ? "Keep useful sensitivity configurations and return to them whenever you need."
            : "Manage your player identity, gaming information, preferences and personal data."}
        </p>
      </div>

      {message && (
        <div
          role="status"
          className="mb-5 rounded-xl border border-[#087bff]/30 bg-[#12323a] p-4 text-sm text-[#a8f5f5]"
        >
          {message}
          <button
            type="button"
            onClick={() => setMessage("")}
            className="ml-3 font-black"
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      {mode === "saved" ? (
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-black">
              Saved profiles ({saved.length})
            </h2>
            <a href="/generator" className={primaryButton}>
              CREATE CONFIG
            </a>
          </div>

          {saved.length === 0 ? (
            <div className="rounded-2xl border border-[#d5e2f0] bg-[#edf6ff]/50 p-6">
              <p className="font-bold">No saved configurations yet.</p>
              <p className="mt-2 text-sm text-[#718198]">
                Generate a profile, then choose SAVE CONFIGURATION.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {saved.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[#d5e2f0] bg-[#edf6ff]/60 p-5"
                >
                  <h3 className="text-lg font-black">{item.deviceName}</h3>
                  <p className="mt-1 text-xs text-[#718198]">
                    {formatDate(item.createdAt)}
                  </p>
                  <p className="mt-3 text-xs text-[#b2c3ca]">
                    {item.system || "Device"} · {item.ram || "RAM not specified"} RAM ·{" "}
                    {item.refreshRate || "Refresh rate not specified"}
                  </p>
                  {item.settings && (
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      {Object.entries(item.settings).map(([key, value]) => (
                        <div key={key} className="rounded-lg bg-[#ffffff] p-2">
                          <p className="text-[10px] text-[#718198]">{key}</p>
                          <p className="text-lg font-black text-[#087bff]">
                            {value}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteSaved(item.id)}
                    className="mt-4 rounded-lg border border-red-400/40 px-3 py-2 text-xs font-bold text-red-300"
                  >
                    DELETE PROFILE
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : (
        <div className="space-y-6">
          <Panel
            title="Player identity"
            description="Create your local UXIT SENSI player profile. No account or login is required."
          >
            <form onSubmit={saveProfile} className="space-y-5">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[#087bff]/40 bg-[#12323a] text-4xl">
                  {profile.avatar}
                </div>
                <div>
                  <p className="font-black">{profile.displayName}</p>
                  <p className="mt-1 text-xs text-[#718198]">
                    Your player identity on this device
                  </p>
                </div>
              </div>

              <div>
                <label className={labelClass}>CHOOSE AVATAR</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {AVATARS.map((avatar) => (
                    <button
                      type="button"
                      key={avatar}
                      onClick={() => setProfile({ ...profile, avatar })}
                      aria-label={`Choose ${avatar} avatar`}
                      aria-pressed={profile.avatar === avatar}
                      className={`flex h-12 w-12 items-center justify-center rounded-xl border text-2xl ${
                        profile.avatar === avatar
                          ? "border-[#087bff] bg-[#17414a]"
                          : "border-[#d5e2f0] bg-[#0b171e]"
                      }`}
                    >
                      {avatar}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  PLAYER NAME
                  <input
                    className={fieldClass}
                    value={profile.displayName}
                    maxLength={40}
                    onChange={(event) =>
                      setProfile({ ...profile, displayName: event.target.value })
                    }
                    placeholder="Enter your player name"
                  />
                </label>

                <label className={labelClass}>
                  FREE FIRE PLAYER ID (OPTIONAL)
                  <input
                    className={fieldClass}
                    value={profile.playerId}
                    maxLength={40}
                    onChange={(event) =>
                      setProfile({ ...profile, playerId: event.target.value })
                    }
                    placeholder="Enter player ID"
                  />
                </label>

                <label className={labelClass}>
                  GAME REGION
                  <select
                    className={fieldClass}
                    value={profile.region}
                    onChange={(event) =>
                      setProfile({ ...profile, region: event.target.value })
                    }
                  >
                    {[
                      "Middle East",
                      "Nigeria / Africa",
                      "India",
                      "Brazil",
                      "Europe",
                      "North America",
                      "Indonesia",
                      "Thailand",
                      "Other",
                    ].map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </label>

                <label className={labelClass}>
                  DEVICE PLATFORM
                  <select
                    className={fieldClass}
                    value={profile.platform}
                    onChange={(event) =>
                      setProfile({ ...profile, platform: event.target.value })
                    }
                  >
                    <option>Android</option>
                    <option>iPhone / iOS</option>
                    <option>Other</option>
                  </select>
                </label>

                <label className={labelClass}>
                  MAIN GAME MODE
                  <select
                    className={fieldClass}
                    value={profile.gameMode}
                    onChange={(event) =>
                      setProfile({ ...profile, gameMode: event.target.value })
                    }
                  >
                    <option>Battle Royale</option>
                    <option>Clash Squad</option>
                    <option>Both</option>
                    <option>Other</option>
                  </select>
                </label>

                <label className={labelClass}>
                  PLAYER BIO (OPTIONAL)
                  <input
                    className={fieldClass}
                    value={profile.bio}
                    maxLength={120}
                    onChange={(event) =>
                      setProfile({ ...profile, bio: event.target.value })
                    }
                    placeholder="A short description"
                  />
                </label>
              </div>

              <button type="submit" className={primaryButton}>
                SAVE PLAYER PROFILE
              </button>
            </form>
          </Panel>

          <Panel
            title="Gaming preferences"
            description="These are the preferences currently saved by your sensitivity generator."
          >
            {Object.keys(preferences).filter(
              (key) =>
                key !== "selectedDevice" &&
                preferences[key] !== "" &&
                preferences[key] !== null &&
                preferences[key] !== undefined
            ).length === 0 ? (
              <p className="text-sm text-[#718198]">
                Your preferences will appear here after you use the generator.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {Object.entries(preferences)
                  .filter(
                    ([key, value]) =>
                      key !== "selectedDevice" &&
                      value !== "" &&
                      value !== null &&
                      value !== undefined
                  )
                  .map(([key, value]) => (
                    <div key={key} className="rounded-xl bg-[#ffffff] p-3">
                      <p className="text-xs capitalize text-[#718198]">
                        {key.replace(/([A-Z])/g, " $1")}
                      </p>
                      <p className="mt-1 break-words text-sm font-bold">
                        {String(value)}
                      </p>
                    </div>
                  ))}
              </div>
            )}
            <a
              href="/generator"
              className={`mt-4 inline-flex ${secondaryButton}`}
            >
              EDIT IN GENERATOR
            </a>
          </Panel>

          <Panel
            title={`Generation history (${history.length})`}
            description="Your recent sensitivity generation activity."
          >
            {history.length > 0 && (
              <button
                type="button"
                onClick={clearHistory}
                className="mb-4 text-xs font-bold text-red-300"
              >
                CLEAR HISTORY
              </button>
            )}

            {history.length === 0 ? (
              <p className="text-sm text-[#718198]">
                Your generated configurations will appear here automatically.
              </p>
            ) : (
              <div className="space-y-3">
                {history.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-xl border border-[#d5e2f0] bg-[#0b171e] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold">{item.deviceName}</h3>
                        <p className="mt-1 text-xs text-[#718198]">
                          {formatDate(item.createdAt)}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#173943] px-3 py-1 text-[10px] font-bold text-[#087bff]">
                        {item.origin === "database"
                          ? "DATABASE PROFILE"
                          : "EXPERIMENTAL"}
                      </span>
                    </div>
                    {item.settings && (
                      <p className="mt-3 text-xs leading-6 text-[#b2c3ca]">
                        General {item.settings.general} · Red Dot{" "}
                        {item.settings.redDot} · 2X {item.settings.scope2x} ·
                        4X {item.settings.scope4x} · Sniper{" "}
                        {item.settings.sniper} · Free Look{" "}
                        {item.settings.freeLook}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </Panel>

          <Panel
            title="Backup and restore"
            description="Move your UXIT SENSI personal data to another browser or device using a backup file."
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={exportBackup}
                className={primaryButton}
              >
                EXPORT MY BACKUP
              </button>
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className={secondaryButton}
              >
                IMPORT BACKUP
              </button>
              <input
                ref={fileInput}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={importBackup}
              />
            </div>
            <p className="mt-3 text-xs leading-5 text-[#718198]">
              Your backup includes your player profile, generator preferences,
              saved configurations and generation history. Keep the backup file
              somewhere safe.
            </p>
          </Panel>

          <Panel
            title="Profile and data controls"
            description="These actions affect data stored by UXIT SENSI in this browser."
          >
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={resetProfile}
                className={secondaryButton}
              >
                RESET PLAYER PROFILE
              </button>
              <button
                type="button"
                onClick={clearAllPersonalData}
                className="rounded-xl border border-red-400/40 px-4 py-3 text-xs font-bold text-red-300 transition hover:bg-red-400/10"
              >
                CLEAR ALL PERSONAL DATA
              </button>
            </div>
            <p className="mt-3 text-xs leading-5 text-[#718198]">
              Resetting your player profile keeps saved configurations and
              history. Clearing all personal data removes your profile,
              preferences, saved configurations and history.
            </p>
          </Panel>
        </div>
      )}

      <p className="mt-8 rounded-xl border border-[#d5e2f0] bg-[#ffffff] p-4 text-xs leading-5 text-[#718198]">
        Your data is stored locally in this browser on this device. It is not
        synced to an account or another device. Export a backup before changing
        devices or clearing browser data. Never include passwords or other
        private login information in your profile.
      </p>
    </main>
  );
}
