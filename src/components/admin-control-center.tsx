"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_PLATFORM_SETTINGS,
  type PlatformSettings,
  type CustomFeature,
} from "@/lib/site-settings";

type ActivityItem = { id: string; action: string; created_at: string };

type Stats = {
  evidenceSubmissions: number;
  sensitivityConfigurations: number;
  playerAccounts: number | null;
  orders: number | null;
  revenue: number | null;
};

type Section = "overview" | "website" | "pricing" | "features" | "legal" | "system";

const tabs: Array<{ id: Section; label: string; description: string }> = [
  { id: "overview", label: "Overview", description: "Platform status and activity" },
  { id: "website", label: "Website content", description: "Homepage text and announcements" },
  { id: "pricing", label: "Pricing", description: "Sensitivity and premium prices" },
  { id: "features", label: "Feature manager", description: "Control visible platform features" },
  { id: "legal", label: "Legal pages", description: "Terms and privacy text" },
  { id: "system", label: "System", description: "Maintenance and platform limits" },
];

const card = "rounded-2xl border border-[#dce8f5] bg-white p-4 shadow-sm sm:p-5";
const label = "mb-1.5 block text-sm font-bold text-[#243b59]";
const input = "w-full rounded-xl border border-[#d5e2f0] bg-white px-3.5 py-3 text-sm text-[#10213a] outline-none transition placeholder:text-[#91a0b3] focus:border-[#087bff] focus:ring-2 focus:ring-[#087bff]/10";
const muted = "text-sm leading-6 text-[#718198]";
const primary = "rounded-xl bg-[#087bff] px-4 py-3 text-sm font-extrabold text-white transition hover:bg-[#0564dc] disabled:cursor-not-allowed disabled:opacity-50";
const secondary = "rounded-xl border border-[#d5e2f0] bg-white px-4 py-3 text-sm font-bold text-[#275078] transition hover:border-[#087bff] hover:text-[#087bff]";

function money(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
  } catch {
    return `${currency} ${value.toLocaleString()}`;
  }
}

export default function AdminControlCenter() {
  const [settings, setSettings] = useState<PlatformSettings>(DEFAULT_PLATFORM_SETTINGS);
  const [stats, setStats] = useState<Stats>({
    evidenceSubmissions: 0,
    sensitivityConfigurations: 0,
    playerAccounts: null,
    orders: null,
    revenue: null,
  });
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [section, setSection] = useState<Section>("overview");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/control", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not load control-centre settings.");
      setSettings(result.settings ?? DEFAULT_PLATFORM_SETTINGS);
      setStats(result.stats ?? { evidenceSubmissions: 0, sensitivityConfigurations: 0, playerAccounts: null, orders: null, revenue: null });
      setActivity(Array.isArray(result.activity) ? result.activity : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load control-centre settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  function updateSite<K extends keyof PlatformSettings["site"]>(key: K, value: PlatformSettings["site"][K]) {
    setSettings((old) => ({ ...old, site: { ...old.site, [key]: value } }));
  }

  function updatePricing<K extends keyof PlatformSettings["pricing"]>(key: K, value: PlatformSettings["pricing"][K]) {
    setSettings((old) => ({ ...old, pricing: { ...old.pricing, [key]: value } }));
  }

  function updateLegal<K extends keyof PlatformSettings["legal"]>(key: K, value: PlatformSettings["legal"][K]) {
    setSettings((old) => ({ ...old, legal: { ...old.legal, [key]: value } }));
  }

  function updateFeature<K extends keyof PlatformSettings["features"]>(key: K, value: boolean) {
    setSettings((old) => ({ ...old, features: { ...old.features, [key]: value } }));
  }

  function updateCustom(id: string, patch: Partial<CustomFeature>) {
    setSettings((old) => ({
      ...old,
      customFeatures: old.customFeatures.map((feature) => feature.id === id ? { ...feature, ...patch } : feature),
    }));
  }

  function addCustomFeature() {
    const id = `custom-${Date.now()}`;
    setSettings((old) => ({
      ...old,
      customFeatures: [...old.customFeatures, {
        id, title: "New feature", description: "Describe what this feature does.", href: "/help", enabled: true, price: 0,
      }],
    }));
  }

  function removeCustomFeature(id: string) {
    setSettings((old) => ({ ...old, customFeatures: old.customFeatures.filter((feature) => feature.id !== id) }));
  }

  async function save() {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/control", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });
      const result = await response.json();

      if (!response.ok && result.saved === true) {
        setMessage(result.error || "Settings were saved, but the activity log could not be updated.");
        return;
      }

      if (!response.ok) {
        throw new Error(result.error || "Could not save settings.");
      }

      setSettings(result.settings ?? settings);
      setMessage("Your changes have been saved. Public settings update without a new deployment.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  const enabledCount = Object.values(settings.features).filter(Boolean).length;
  const currency = settings.pricing.currency || "NGN";

  return (
    <div className="mt-7 space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-[#cfe3fa] bg-gradient-to-r from-white to-[#f1f8ff] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[.18em] text-[#087bff]">Platform management</p>
          <h2 className="mt-1 text-xl font-black text-[#10213a]">Control centre</h2>
          <p className={muted}>Manage saved settings, public content, prices and feature availability.</p>
        </div>
        <button type="button" onClick={() => void save()} disabled={saving || loading} className={primary}>
          {saving ? "Saving changes…" : "Save all changes"}
        </button>
      </div>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {message && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{message}</div>}
      {loading && <div className={`${card} ${muted}`}>Loading your platform settings…</div>}

      {!loading && (
        <div className="grid gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
          <nav className={`${card} h-fit`} aria-label="Control centre sections">
            <p className="mb-3 px-2 text-xs font-black uppercase tracking-widest text-[#8191a5]">Management</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
              {tabs.map((tab) => (
                <button
                  type="button"
                  key={tab.id}
                  onClick={() => setSection(tab.id)}
                  className={`rounded-xl px-3 py-3 text-left transition ${section === tab.id ? "bg-[#eaf4ff] text-[#087bff] ring-1 ring-[#cfe3fa]" : "text-[#435873] hover:bg-[#f5f9fe]"}`}
                >
                  <span className="block text-sm font-extrabold">{tab.label}</span>
                  <span className="mt-1 hidden text-[11px] leading-4 text-[#8191a5] lg:block">{tab.description}</span>
                </button>
              ))}
            </div>
          </nav>

          <div className="min-w-0 space-y-5">
            {section === "overview" && (
              <>
                <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                  <div className={card}><p className={muted}>Evidence submissions</p><p className="mt-2 text-3xl font-black text-[#087bff]">{stats.evidenceSubmissions}</p></div>
                  <div className={card}><p className={muted}>Sensitivity records</p><p className="mt-2 text-3xl font-black text-[#087bff]">{stats.sensitivityConfigurations}</p></div>
                  <div className={card}><p className={muted}>Player accounts</p><p className="mt-2 text-xl font-black text-[#10213a]">Not enabled</p></div>
                  <div className={card}><p className={muted}>Orders / revenue</p><p className="mt-2 text-xl font-black text-[#10213a]">Not connected</p></div>
                </div>
                <div className={card}>
                  <h3 className="font-black text-[#10213a]">Recent administrator activity</h3>
                  {activity.length === 0 ? <p className={`mt-3 ${muted}`}>No administrator activity has been recorded yet.</p> : (
                    <div className="mt-3 divide-y divide-[#e4edf7]">
                      {activity.map((item) => <div key={item.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm"><span className="font-bold text-[#334e6f]">{item.action.replaceAll("_", " ")}</span><span className="text-xs text-[#8191a5]">{new Date(item.created_at).toLocaleString()}</span></div>)}
                    </div>
                  )}
                </div>
                <div className={card}>
                  <h3 className="font-black text-[#10213a]">Platform status</h3>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-[#f5f9fe] p-4"><p className="text-xs font-bold text-[#718198]">Features switched on</p><p className="mt-1 text-2xl font-black text-[#087bff]">{enabledCount}</p></div>
                    <div className="rounded-xl bg-[#f5f9fe] p-4"><p className="text-xs font-bold text-[#718198]">Maintenance mode</p><p className="mt-1 text-lg font-black text-[#10213a]">{settings.features.maintenanceMode ? "ON" : "OFF"}</p></div>
                  </div>
                  <p className={`mt-4 ${muted}`}>Player accounts, payment processing, orders and revenue tracking are not part of the current public backend. These figures are not invented or estimated.</p>
                </div>
                <div className={card}>
                  <h3 className="font-black text-[#10213a]">Quick links</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a className={secondary} href="/admin">Dashboard</a>
                    <a className={secondary} href="/admin#moderation">Moderation</a>
                    <a className={secondary} href="/admin/change-password">Change admin password</a>
                    <a className={secondary} href="/pricing">Public pricing page</a>
                  </div>
                </div>
              </>
            )}

            {section === "website" && (
              <div className={`${card} space-y-4`}>
                <div><h3 className="font-black text-[#10213a]">Homepage and brand content</h3><p className={muted}>These values are stored in Supabase and can be updated without changing code.</p></div>
                <div><label className={label}>Website title</label><input className={input} maxLength={80} value={settings.site.siteTitle} onChange={(e) => updateSite("siteTitle", e.target.value)} /></div>
                <div><label className={label}>Announcement banner</label><input className={input} maxLength={160} value={settings.site.announcement} onChange={(e) => updateSite("announcement", e.target.value)} /></div>
                <div><label className={label}>Homepage headline</label><input className={input} maxLength={160} value={settings.site.heroTitle} onChange={(e) => updateSite("heroTitle", e.target.value)} /></div>
                <div><label className={label}>Homepage description</label><textarea className={input} rows={4} maxLength={500} value={settings.site.heroDescription} onChange={(e) => updateSite("heroDescription", e.target.value)} /></div>
                <div><label className={label}>Footer description</label><textarea className={input} rows={3} maxLength={240} value={settings.site.footerText} onChange={(e) => updateSite("footerText", e.target.value)} /></div>
              </div>
            )}

            {section === "pricing" && (
              <div className={`${card} space-y-4`}>
                <div><h3 className="font-black text-[#10213a]">Pricing controls</h3><p className={muted}>Set the generation price and the bank account players should use for manual transfers. Receipts are reviewed in the Generation Payments section.</p></div>
                <div><label className={label}>Currency code</label><input className={input} maxLength={8} value={settings.pricing.currency} onChange={(e) => updatePricing("currency", e.target.value.toUpperCase())} placeholder="NGN" /></div>
                <div><label className={label}>Payment bank</label><input className={input} maxLength={60} value={settings.pricing.paymentBank} onChange={(e) => updatePricing("paymentBank", e.target.value)} placeholder="OPay" /></div>
                <div><label className={label}>Account name</label><input className={input} maxLength={100} value={settings.pricing.paymentAccountName} onChange={(e) => updatePricing("paymentAccountName", e.target.value)} placeholder="Favour" /></div>
                <div><label className={label}>Account number</label><input className={input} maxLength={20} value={settings.pricing.paymentAccountNumber} onChange={(e) => updatePricing("paymentAccountNumber", e.target.value)} placeholder="9014279449" /></div>
                {([
                  ["sensitivityPrice", "Sensitivity configuration price"],
                  ["premiumPrice", "Premium access price"],
                  ["accessCodePrice", "Access-code price"],
                ] as const).map(([key, title]) => (
                  <div key={key}><label className={label}>{title}</label><input className={input} type="number" min="0" max="1000000000" step="1" value={settings.pricing[key]} onChange={(e) => updatePricing(key, Math.max(0, Number(e.target.value) || 0))} /><p className="mt-1 text-xs text-[#8191a5]">Preview: {money(settings.pricing[key], currency)}</p></div>
                ))}
                <label className="flex items-start gap-3 rounded-xl bg-[#f5f9fe] p-4">
                  <input type="checkbox" checked={settings.pricing.paymentsEnabled} onChange={(e) => updatePricing("paymentsEnabled", e.target.checked)} className="mt-1 h-4 w-4 accent-[#087bff]" />
                  <span><strong className="block text-sm text-[#243b59]">Mark payments as enabled</strong><span className="text-xs leading-5 text-[#718198]">Enable manual bank-transfer payments only after the database migration has been applied and the full payment flow has been tested.</span></span>
                </label>
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-800">Players must transfer the exact amount and submit proof. Admin approval releases one sensitivity generation. Each new generation requires a new payment.</div>
              </div>
            )}

            {section === "features" && (
              <div className={`${card} space-y-4`}>
                <div><h3 className="font-black text-[#10213a]">Feature availability</h3><p className={muted}>Control which existing sections appear in the shared navigation. Direct page access is not blocked by these switches.</p></div>
                {([
                  ["generator", "Sensitivity generator"],
                  ["devices", "Device catalogue"],
                  ["research", "Research centre"],
                  ["evidence", "Evidence submissions"],
                  ["tools", "Gaming tools"],
                  ["community", "Community"],
                  ["savedProfiles", "Saved profiles"],
                  ["profile", "Player profile"],
                  ["premium", "Premium area"],
                  ["maintenanceMode", "Maintenance mode"],
                ] as const).map(([key, title]) => (
                  <label key={key} className="flex items-center justify-between gap-4 rounded-xl border border-[#e4edf7] p-3">
                    <span><strong className="block text-sm text-[#243b59]">{title}</strong><span className="text-xs text-[#8191a5]">{key === "maintenanceMode" ? "Redirects public pages to the maintenance screen while enabled" : "Controls visibility in the shared navigation"}</span></span>
                    <input type="checkbox" checked={settings.features[key]} onChange={(e) => updateFeature(key, e.target.checked)} className="h-5 w-5 shrink-0 accent-[#087bff]" />
                  </label>
                ))}
                <div className="border-t border-[#e4edf7] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-3"><div><h4 className="font-black text-[#10213a]">Custom feature entries</h4><p className={muted}>Add configurable feature cards and navigation links to existing routes.</p></div><button type="button" onClick={addCustomFeature} className={secondary}>Add feature</button></div>
                  {settings.customFeatures.length === 0 && <p className="mt-3 rounded-xl bg-[#f5f9fe] p-4 text-sm text-[#718198]">No custom feature entries yet.</p>}
                  <div className="mt-3 space-y-3">
                    {settings.customFeatures.map((feature) => (
                      <div key={feature.id} className="rounded-xl border border-[#dce8f5] p-4">
                        <div className="flex items-center justify-between gap-2"><strong className="text-sm text-[#243b59]">Custom feature</strong><button type="button" onClick={() => removeCustomFeature(feature.id)} className="text-xs font-bold text-red-600">Remove</button></div>
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                          <div><label className={label}>Feature title</label><input className={input} value={feature.title} onChange={(e) => updateCustom(feature.id, { title: e.target.value })} maxLength={60} /></div>
                          <div><label className={label}>Page route</label><input className={input} value={feature.href} onChange={(e) => updateCustom(feature.id, { href: e.target.value })} maxLength={160} placeholder="/your-existing-page" /></div>
                          <div className="sm:col-span-2"><label className={label}>Description</label><textarea className={input} rows={2} value={feature.description} onChange={(e) => updateCustom(feature.id, { description: e.target.value })} maxLength={240} /></div>
                          <div><label className={label}>Displayed price (optional)</label><input className={input} type="number" min="0" value={feature.price} onChange={(e) => updateCustom(feature.id, { price: Math.max(0, Number(e.target.value) || 0) })} /></div>
                          <label className="flex items-center gap-2 self-end pb-3 text-sm font-bold text-[#243b59]"><input type="checkbox" checked={feature.enabled} onChange={(e) => updateCustom(feature.id, { enabled: e.target.checked })} className="h-4 w-4 accent-[#087bff]" /> Show this entry</label>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <p className="rounded-xl bg-[#f5f9fe] p-3 text-xs leading-5 text-[#718198]">Important: these controls can publish configurable entries and switch existing features on or off. Creating a genuinely new tool, workflow, payment integration or backend capability still requires code and a deployment.</p>
              </div>
            )}

            {section === "legal" && (
              <div className={`${card} space-y-4`}>
                <div><h3 className="font-black text-[#10213a]">Legal page editor</h3><p className={muted}>Edit the public Terms & Conditions and Privacy Policy. Save to publish your text.</p></div>
                <div><label className={label}>Terms & Conditions</label><textarea className={input} rows={14} maxLength={15000} value={settings.legal.terms} onChange={(e) => updateLegal("terms", e.target.value)} /></div>
                <div><label className={label}>Privacy Policy</label><textarea className={input} rows={14} maxLength={15000} value={settings.legal.privacy} onChange={(e) => updateLegal("privacy", e.target.value)} /></div>
                <p className="text-xs leading-5 text-[#8191a5]">Have legal wording reviewed for your actual services and jurisdiction before launch.</p>
              </div>
            )}

            {section === "system" && (
              <div className={`${card} space-y-4`}>
                <div><h3 className="font-black text-[#10213a]">System configuration</h3><p className={muted}>Operational information for the current project build.</p></div>
                <div className="rounded-xl bg-[#f5f9fe] p-4"><p className="text-xs font-bold uppercase tracking-wider text-[#718198]">Database</p><p className="mt-1 font-black text-[#10213a]">Supabase</p><p className="mt-1 text-xs text-[#718198]">Platform settings and admin activity are stored in the Supabase project.</p></div>
                <div className="rounded-xl bg-[#f5f9fe] p-4"><p className="text-xs font-bold uppercase tracking-wider text-[#718198]">Authentication</p><p className="mt-1 font-black text-[#10213a]">Administrator-only sign-in</p><p className="mt-1 text-xs text-[#718198]">Public players do not need an account.</p></div>
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800"><strong>Not yet connected:</strong> payment gateway, order records, player account administration, traffic analytics, automatic backups and full maintenance-page blocking. This dashboard does not pretend those systems are active.</div>
                <a href="/admin/change-password" className={secondary + " inline-flex"}>Change administrator password</a>
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => void load()} disabled={saving} className={secondary}>Discard / reload</button>
              <button type="button" onClick={() => void save()} disabled={saving} className={primary}>{saving ? "Saving…" : "Save all changes"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
