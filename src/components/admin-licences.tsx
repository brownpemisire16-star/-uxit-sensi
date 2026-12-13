"use client";

import { useCallback, useEffect, useState } from "react";

type Licence = {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_contact: string | null;
  site_slug: string | null;
  licence_key: string;
  status: "active" | "suspended" | "revoked";
  expires_at: string | null;
  notes: string | null;
  created_at: string;
};

const panel = "rounded-2xl border border-[#dce8f5] bg-white p-4 sm:p-5";
const field = "w-full rounded-lg border border-[#d5e2f0] bg-white px-3 py-2.5 text-sm text-[#10213a] outline-none focus:border-[#087bff]";
const action = "rounded-lg border px-3 py-2 text-xs font-bold disabled:opacity-50";

export default function AdminLicences() {
  const [licences, setLicences] = useState<Licence[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerContact, setCustomerContact] = useState("");
  const [siteSlug, setSiteSlug] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [notes, setNotes] = useState("");
  const [expiryDrafts, setExpiryDrafts] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/licences", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not load licences.");
      setLicences(result.licences ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load licences.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function createLicence(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy("create");
    setError("");
    setMessage("");
    setWelcomeMessage("");

    try {
      const response = await fetch("/api/admin/licences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerContact,
          siteSlug,
          expiresAt: expiresAt ? new Date(`${expiresAt}T23:59:59`).toISOString() : null,
          notes,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not create licence.");

      const created = result.licence;
      if (!created?.licence_key || !created?.customer_name) {
        throw new Error("Licence created, but welcome message data is missing. Refresh the customer list.");
      }

      const expiryMessage = created.expires_at
        ? `Your access is valid until ${new Intl.DateTimeFormat("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          }).format(new Date(created.expires_at))}.`
        : "Your access has no fixed expiry date.";

      setWelcomeMessage(`Welcome to UXIT SENSI!

Your account has been registered successfully.

🌐 Website: https://uxit-sensi.netlify.app

🔐 Your private access key: ${created.licence_key}

How to access:

1. Open the website.
2. Navigate to Generator.
3. Enter your private access key.
4. Activate your access.
5. Start generating your Free Fire sensitivity settings.

${expiryMessage}

Please keep your access key private. Do not share it with anyone.

Thank you for choosing UXIT SENSI!`);

      setCustomerName("");
      setCustomerEmail("");
      setCustomerContact("");
      setSiteSlug("");
      setExpiresAt("");
      setNotes("");
      setMessage("Customer licence created successfully.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create licence.");
    } finally {
      setBusy("");
    }
  }

  async function updateLicence(id: string, updates: { status?: string; expiresAt?: string | null }) {
    setBusy(id);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/licences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updates }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update licence.");
      setMessage("Licence updated.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update licence.");
    } finally {
      setBusy("");
    }
  }

  async function copyKey(key: string) {
    try {
      await navigator.clipboard.writeText(key);
      setMessage("Licence key copied.");
      setError("");
    } catch {
      setError("Could not copy the key. Select and copy it manually.");
    }
  }

  async function copyWelcomeMessage() {
    try {
      await navigator.clipboard.writeText(welcomeMessage);
      setMessage("Customer welcome message copied. Paste it into WhatsApp.");
      setError("");
    } catch {
      setError("Could not copy the message. Please select and copy it manually.");
    }
  }

  const active = licences.filter((item) => item.status === "active").length;
  const suspended = licences.filter((item) => item.status === "suspended").length;
  const revoked = licences.filter((item) => item.status === "revoked").length;

  return (
    <section className="mt-8 space-y-5" id="customer-licences">
      <div>
        <p className="text-xs font-black uppercase tracking-widest text-[#087bff]">Business management</p>
        <h2 className="mt-1 text-2xl font-black">Customer Licences</h2>
        <p className="mt-1 text-sm text-[#718198]">
          Create and manage private customer licence records. Customer websites and licence enforcement are connected in Stage 2.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Total customers", licences.length],
          ["Active", active],
          ["Suspended", suspended],
          ["Revoked", revoked],
        ].map(([label, value]) => (
          <div key={label} className={panel}>
            <p className="text-xs text-[#718198]">{label}</p>
            <p className="mt-2 text-2xl font-black text-[#087bff]">{value}</p>
          </div>
        ))}
      </div>

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}

      {welcomeMessage && (
        <div className={`${panel} space-y-3`}>
          <div>
            <h3 className="text-lg font-black">Customer welcome message</h3>
            <p className="mt-1 text-xs text-[#718198]">
              The customer's real access key and expiry have been inserted.
            </p>
          </div>
          <textarea
            className={field}
            value={welcomeMessage}
            readOnly
            rows={15}
            aria-label="Complete customer welcome message"
          />
          <button
            type="button"
            onClick={() => void copyWelcomeMessage()}
            className="rounded-xl bg-[#087bff] px-5 py-3 text-sm font-black text-white hover:bg-[#0668d8]"
          >
            Copy customer welcome message
          </button>
        </div>
      )}

      <form onSubmit={createLicence} className={`${panel} space-y-4`}>
        <div>
          <h3 className="text-lg font-black">Register a customer</h3>
          <p className="mt-1 text-xs text-[#718198]">A secure unique licence key will be generated automatically.</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs font-bold text-[#334e6f]">
            Customer name *
            <input className={field} value={customerName} onChange={(e) => setCustomerName(e.target.value)} maxLength={100} required placeholder="Customer name" />
          </label>
          <label className="space-y-1 text-xs font-bold text-[#334e6f]">
            Customer email *
            <input className={field} type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} maxLength={254} required placeholder="customer@example.com" />
          </label>
          <label className="space-y-1 text-xs font-bold text-[#334e6f]">
            Contact number
            <input className={field} value={customerContact} onChange={(e) => setCustomerContact(e.target.value)} maxLength={60} placeholder="Optional" />
          </label>
          <label className="space-y-1 text-xs font-bold text-[#334e6f]">
            Website name / subdomain
            <input className={field} value={siteSlug} onChange={(e) => setSiteSlug(e.target.value.toLowerCase())} maxLength={40} pattern="[a-z0-9]([a-z0-9-]*[a-z0-9])?" placeholder="customer-site" />
          </label>
          <label className="space-y-1 text-xs font-bold text-[#334e6f]">
            Licence expiry
            <input className={field} type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
          </label>
          <label className="space-y-1 text-xs font-bold text-[#334e6f] sm:col-span-2">
            Private notes
            <textarea className={field} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1000} rows={2} placeholder="Optional private notes" />
          </label>
        </div>

        <button type="submit" disabled={busy !== ""} className="rounded-xl bg-[#087bff] px-5 py-3 text-sm font-black text-white hover:bg-[#0668d8] disabled:opacity-50">
          {busy === "create" ? "Creating…" : "Create customer licence"}
        </button>
      </form>

      <div className={panel}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-black">Registered customers</h3>
            <p className="text-xs text-[#718198]">Your private customer and licence records.</p>
          </div>
          <button type="button" onClick={() => void load()} disabled={loading} className={`${action} border-[#087bff] text-[#087bff]`}>
            {loading ? "Refreshing…" : "Refresh"}
          </button>
        </div>

        {loading && <p className="mt-4 text-sm text-[#718198]">Loading customer records…</p>}
        {!loading && licences.length === 0 && <p className="mt-4 text-sm text-[#718198]">No customer licences have been created yet.</p>}

        <div className="mt-4 space-y-4">
          {licences.map((item) => (
            <article key={item.id} className="rounded-xl border border-[#dce8f5] p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h4 className="font-black">{item.customer_name}</h4>
                  <p className="mt-1 text-sm text-[#718198]">{item.customer_email}</p>
                  {item.customer_contact && <p className="text-xs text-[#718198]">{item.customer_contact}</p>}
                  {item.site_slug && <p className="mt-1 text-xs text-[#087bff]">Website name: {item.site_slug}</p>}
                </div>
                <span className={`rounded-full border px-2.5 py-1 text-[10px] font-black uppercase ${
                  item.status === "active" ? "border-emerald-200 bg-emerald-50 text-emerald-700" :
                  item.status === "suspended" ? "border-amber-200 bg-amber-50 text-amber-700" :
                  "border-red-200 bg-red-50 text-red-700"
                }`}>{item.status}</span>
              </div>

              <div className="mt-3 rounded-lg bg-[#f4f8fc] p-3">
                <p className="text-[10px] font-black uppercase tracking-wider text-[#718198]">Private licence key</p>
                <p className="mt-1 break-all font-mono text-xs text-[#10213a]">{item.licence_key}</p>
                <button type="button" onClick={() => void copyKey(item.licence_key)} className="mt-2 text-xs font-bold text-[#087bff]">Copy licence key</button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#718198]">
                <span>Created: {new Date(item.created_at).toLocaleDateString()}</span>
                <span>·</span>
                <span>Current expiry: {item.expires_at ? new Date(item.expires_at).toLocaleDateString() : "No expiry set"}</span>
              </div>
              <div className="mt-3 flex flex-wrap items-end gap-2">
                <label className="min-w-0 flex-1 space-y-1 text-xs font-bold text-[#334e6f]">
                  Update expiry date
                  <input
                    className={field}
                    type="date"
                    value={expiryDrafts[item.id] ?? (item.expires_at ? item.expires_at.slice(0, 10) : "")}
                    onChange={(e) => setExpiryDrafts((previous) => ({ ...previous, [item.id]: e.target.value }))}
                  />
                </label>
                <button
                  type="button"
                  disabled={busy !== ""}
                  onClick={() => {
                    const value = expiryDrafts[item.id] ?? (item.expires_at ? item.expires_at.slice(0, 10) : "");
                    void updateLicence(item.id, {
                      expiresAt: value ? new Date(`${value}T23:59:59`).toISOString() : null,
                    });
                  }}
                  className={`${action} border-[#087bff] text-[#087bff]`}
                >
                  Save expiry
                </button>
              </div>
              {item.notes && <p className="mt-2 whitespace-pre-wrap text-xs text-[#718198]">Notes: {item.notes}</p>}

              <div className="mt-4 flex flex-wrap gap-2">
                {item.status === "suspended" && (
                  <button type="button" disabled={busy !== ""} onClick={() => void updateLicence(item.id, { status: "active" })} className={`${action} border-emerald-300 text-emerald-700`}>
                    Activate
                  </button>
                )}
                {item.status === "active" && (
                  <button type="button" disabled={busy !== ""} onClick={() => void updateLicence(item.id, { status: "suspended" })} className={`${action} border-amber-300 text-amber-700`}>
                    Suspend
                  </button>
                )}
                {item.status !== "revoked" && (
                  <button type="button" disabled={busy !== ""} onClick={() => {
                    if (window.confirm("Permanently revoke this licence?")) {
                      void updateLicence(item.id, { status: "revoked" });
                    }
                  }} className={`${action} border-red-300 text-red-700`}>
                    Revoke
                  </button>
                )}
                {busy === item.id && <span className="self-center text-xs text-[#718198]">Saving…</span>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
