"use client";

import { useEffect, useState } from "react";
import { DEFAULT_PLATFORM_SETTINGS, type PlatformSettings } from "@/lib/site-settings";

const shell = "mx-auto max-w-4xl px-4 py-10 sm:px-6";
const panel = "rounded-2xl border border-[#dce8f5] bg-white p-5 shadow-sm sm:p-7";

function usePlatformSettings() {
  const [settings, setSettings] = useState<PlatformSettings>(DEFAULT_PLATFORM_SETTINGS);
  useEffect(() => {
    let active = true;
    fetch("/api/site-settings", { cache: "no-store" })
      .then((response) => response.json())
      .then((result) => { if (active && result.settings) setSettings(result.settings); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);
  return settings;
}

function TextDocument({ title, content }: { title: string; content: string }) {
  return (
    <main className="min-h-screen bg-[#f7faff] text-[#10213a]">
      <section className={shell}>
        <p className="text-xs font-black uppercase tracking-[.2em] text-[#087bff]">UXIT SENSI · Information</p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">{title}</h1>
        <article className={`${panel} mt-6`}>
          <div className="whitespace-pre-wrap break-words text-sm leading-7 text-[#435873]">{content}</div>
        </article>
      </section>
    </main>
  );
}

export function TermsPage() {
  const settings = usePlatformSettings();
  return <TextDocument title="Terms & Conditions" content={settings.legal.terms} />;
}

export function PrivacyPage() {
  const settings = usePlatformSettings();
  return <TextDocument title="Privacy Policy" content={settings.legal.privacy} />;
}
