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

export function PricingPage() {
  const settings = usePlatformSettings();
  const currency = settings.pricing.currency || "NGN";
  const format = (value: number) => {
    try {
      return new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
    } catch {
      return `${currency} ${value.toLocaleString()}`;
    }
  };
  const prices = [
    { title: "Sensitivity configuration", value: settings.pricing.sensitivityPrice, note: "Price set by the platform administrator" },
    { title: "Premium access", value: settings.pricing.premiumPrice, note: "Premium service price setting" },
    { title: "Access code", value: settings.pricing.accessCodePrice, note: "Access-code price setting" },
  ];
  return (
    <main className="min-h-screen bg-[#f7faff] text-[#10213a]">
      <section className={shell}>
        <p className="text-xs font-black uppercase tracking-[.2em] text-[#087bff]">UXIT SENSI · Pricing</p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">Platform pricing</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#718198]">Prices shown here are the current values configured by the platform administrator.</p>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {prices.map((item) => (
            <article key={item.title} className="rounded-2xl border border-[#dce8f5] bg-white p-5 shadow-sm">
              <h2 className="font-black text-[#243b59]">{item.title}</h2>
              <p className="mt-4 text-3xl font-black text-[#087bff]">{format(item.value)}</p>
              <p className="mt-2 text-xs leading-5 text-[#8191a5]">{item.note}</p>
            </article>
          ))}
        </div>
        <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
          Checkout and payment verification are not connected yet. Displayed prices do not mean a payment can currently be made through this website.
        </div>
      </section>
    </main>
  );
}
