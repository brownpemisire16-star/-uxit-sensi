"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Evidence = {
  id: string;
  device_name: string;
  device_slug: string;
  specification_name: string;
  specification_value: string;
  status: string;
  review_notes: string | null;
  created_at: string;
};

type Source = {
  id: string;
  submission_id: string;
  source_name: string;
  source_url: string;
  evidence_notes: string | null;
};

type Sensitivity = {
  id: string;
  device_name: string;
  device_slug: string;
  ram_gb: number | null;
  refresh_rate_hz: number | null;
  general: number;
  red_dot: number;
  scope_2x: number;
  scope_4x: number;
  sniper: number;
  free_look: number;
  config_type: string;
  status: string;
  source_name: string | null;
  source_url: string | null;
  testing_notes: string | null;
  created_at: string;
};

type Data = {
  evidence: Evidence[];
  sources: Source[];
  sensitivities: Sensitivity[];
};

type Tab = "overview" | "evidence" | "sensitivities";

const panel = "rounded-2xl border border-[#263d48] bg-[#111d25] p-4 sm:p-5";
const muted = "text-sm text-[#91a7b0]";
const button = "rounded-lg px-3 py-2 text-xs font-black transition disabled:opacity-50";

function Status({ value }: { value: string }) {
  const colour = value === "approved"
    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
    : value === "rejected"
      ? "border-red-500/40 bg-red-500/10 text-red-300"
      : "border-amber-500/40 bg-amber-500/10 text-amber-300";

  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-black uppercase ${colour}`}>{value || "unknown"}</span>;
}

export default function AdminModeration() {
  const [data, setData] = useState<Data>({ evidence: [], sources: [], sensitivities: [] });
  const [tab, setTab] = useState<Tab>("overview");
  const [filter, setFilter] = useState("pending");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/moderation", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not load dashboard.");
      setData({
        evidence: result.evidence ?? [],
        sources: result.sources ?? [],
        sensitivities: result.sensitivities ?? [],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const counts = useMemo(() => {
    const all = [...data.evidence, ...data.sensitivities];
    return {
      total: all.length,
      pending: all.filter((item) => item.status === "pending").length,
      approved: all.filter((item) => item.status === "approved").length,
      rejected: all.filter((item) => item.status === "rejected").length,
    };
  }, [data]);

  async function moderate(type: "evidence" | "sensitivity", id: string, status: string) {
    const key = `${type}:${id}`;
    setBusy(key);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/moderation", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, id, status, reviewNotes: notes[key] ?? "" }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update record.");
      setMessage(`Record ${status}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update record.");
    } finally {
      setBusy("");
    }
  }

  const visibleEvidence = data.evidence.filter((item) => filter === "all" || item.status === filter);
  const visibleSensitivities = data.sensitivities.filter((item) => filter === "all" || item.status === filter);

  return (
    <div className="mt-8 space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["All records", counts.total],
          ["Pending", counts.pending],
          ["Approved", counts.approved],
          ["Rejected", counts.rejected],
        ].map(([label, value]) => (
          <div key={label} className={panel}>
            <p className={muted}>{label}</p>
            <p className="mt-2 text-3xl font-black text-[#20d9e8]">{value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {([
          ["overview", "Overview"],
          ["evidence", "Evidence review"],
          ["sensitivities", "Sensitivity review"],
        ] as const).map(([value, label]) => (
          <button key={value} onClick={() => setTab(value)} className={`${button} ${tab === value ? "bg-[#20d9e8] text-[#071116]" : "border border-[#36505c] text-[#c5d8df]"}`}>
            {label}
          </button>
        ))}
        <button onClick={() => void load()} disabled={loading} className={`${button} border border-[#20d9e8] text-[#20d9e8]`}>
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {error && <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
      {message && <p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">{message}</p>}

      {loading && <p className={muted}>Loading moderation records…</p>}

      {!loading && tab === "overview" && (
        <div className={panel}>
          <h2 className="text-lg font-black text-[#20d9e8]">Moderation overview</h2>
          <p className={`mt-2 ${muted}`}>Review player-submitted device evidence and sensitivity configurations. Only approved records are intended for public display.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button onClick={() => setTab("evidence")} className="rounded-xl border border-[#36505c] p-4 text-left hover:border-[#20d9e8]">
              <strong>Evidence submissions</strong>
              <p className={`mt-1 ${muted}`}>{data.evidence.length} records loaded</p>
            </button>
            <button onClick={() => setTab("sensitivities")} className="rounded-xl border border-[#36505c] p-4 text-left hover:border-[#20d9e8]">
              <strong>Sensitivity configurations</strong>
              <p className={`mt-1 ${muted}`}>{data.sensitivities.length} records loaded</p>
            </button>
          </div>
          {counts.total === 0 && <p className="mt-5 rounded-xl border border-dashed border-[#36505c] p-4 text-sm text-[#91a7b0]">No records have been submitted yet. The dashboard is connected and will show submissions when they arrive.</p>}
        </div>
      )}

      {!loading && tab !== "overview" && (
        <div className="space-y-4">
          <div className={panel}>
            <label className="text-sm font-bold text-[#c5d8df]" htmlFor="status-filter">Show records</label>
            <select id="status-filter" value={filter} onChange={(event) => setFilter(event.target.value)} className="ml-3 rounded-lg border border-[#36505c] bg-[#081219] px-3 py-2 text-sm text-white">
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="all">All statuses</option>
            </select>
          </div>

          {tab === "evidence" && visibleEvidence.map((item) => {
            const key = `evidence:${item.id}`;
            const sources = data.sources.filter((source) => source.submission_id === item.id);
            return (
              <article key={item.id} className={panel}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-black">{item.device_name}</h3>
                  <Status value={item.status} />
                </div>
                <p className="mt-3 text-sm"><strong>{item.specification_name}:</strong> {item.specification_value}</p>
                <p className={`mt-1 ${muted}`}>Device slug: {item.device_slug}</p>
                <p className={`mt-1 ${muted}`}>Submitted: {new Date(item.created_at).toLocaleString()}</p>
                {sources.map((source) => (
                  <div key={source.id} className="mt-3 rounded-xl border border-[#263d48] p-3">
                    <p className="text-sm font-bold">{source.source_name}</p>
                    <a href={source.source_url} target="_blank" rel="noopener noreferrer" className="mt-1 block break-all text-xs text-[#20d9e8] underline">{source.source_url}</a>
                    {source.evidence_notes && <p className={`mt-2 ${muted}`}>{source.evidence_notes}</p>}
                  </div>
                ))}
                {item.review_notes && <p className={`mt-3 ${muted}`}>Previous review: {item.review_notes}</p>}
                <textarea value={notes[key] ?? item.review_notes ?? ""} onChange={(event) => setNotes((old) => ({ ...old, [key]: event.target.value }))} placeholder="Review notes (optional)" rows={2} className="mt-3 w-full rounded-xl border border-[#36505c] bg-[#081219] p-3 text-sm text-white outline-none focus:border-[#20d9e8]" />
                <div className="mt-3 flex flex-wrap gap-2">
                  <button disabled={!!busy} onClick={() => void moderate("evidence", item.id, "approved")} className={`${button} bg-emerald-600 text-white`}>Approve</button>
                  <button disabled={!!busy} onClick={() => void moderate("evidence", item.id, "rejected")} className={`${button} bg-red-600 text-white`}>Reject</button>
                  <button disabled={!!busy} onClick={() => void moderate("evidence", item.id, "pending")} className={`${button} border border-[#36505c] text-[#c5d8df]`}>Set pending</button>
                  {busy === key && <span className="self-center text-xs text-[#91a7b0]">Saving…</span>}
                </div>
              </article>
            );
          })}

          {tab === "sensitivities" && visibleSensitivities.map((item) => {
            const key = `sensitivity:${item.id}`;
            return (
              <article key={item.id} className={panel}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-black">{item.device_name}</h3>
                  <Status value={item.status} />
                </div>
                <p className={`mt-1 ${muted}`}>{item.ram_gb ?? "?"} GB RAM · {item.refresh_rate_hz ?? "?"} Hz · {item.config_type}</p>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                  {[
                    ["General", item.general], ["Red Dot", item.red_dot],
                    ["2X", item.scope_2x], ["4X", item.scope_4x],
                    ["Sniper", item.sniper], ["Free Look", item.free_look],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-lg bg-[#081219] p-2">
                      <p className="text-[#91a7b0]">{label}</p>
                      <p className="mt-1 text-lg font-black text-[#20d9e8]">{value}</p>
                    </div>
                  ))}
                </div>
                {item.source_name && <p className={`mt-3 ${muted}`}>Source: {item.source_name}</p>}
                {item.source_url && <a href={item.source_url} target="_blank" rel="noopener noreferrer" className="mt-1 block break-all text-xs text-[#20d9e8] underline">{item.source_url}</a>}
                {item.testing_notes && <p className={`mt-2 ${muted}`}>{item.testing_notes}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button disabled={!!busy} onClick={() => void moderate("sensitivity", item.id, "approved")} className={`${button} bg-emerald-600 text-white`}>Approve</button>
                  <button disabled={!!busy} onClick={() => void moderate("sensitivity", item.id, "rejected")} className={`${button} bg-red-600 text-white`}>Reject</button>
                  <button disabled={!!busy} onClick={() => void moderate("sensitivity", item.id, "pending")} className={`${button} border border-[#36505c] text-[#c5d8df]`}>Set pending</button>
                  {busy === key && <span className="self-center text-xs text-[#91a7b0]">Saving…</span>}
                </div>
              </article>
            );
          })}

          {((tab === "evidence" && visibleEvidence.length === 0) || (tab === "sensitivities" && visibleSensitivities.length === 0)) && (
            <p className={`${panel} ${muted}`}>No records match this status filter.</p>
          )}
        </div>
      )}
    </div>
  );
}
