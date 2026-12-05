"use client";

import { useState } from "react";
import Link from "next/link";

export default function ChangeAdminPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (password.length < 10) return setError("Use at least 10 characters.");
    if (password !== confirm) return setError("The passwords do not match.");

    setLoading(true);
    try {
      const response = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Password change failed.");
      } else {
        setMessage("Password changed successfully. Use your new password next time you sign in.");
        setPassword("");
        setConfirm("");
      }
    } catch {
      setError("Could not contact the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7faff] px-4 py-12 text-[#10213a]">
      <section className="mx-auto mt-10 max-w-md rounded-3xl border border-[#dce8f5] bg-white shadow-sm p-7">
        <p className="text-xs font-black uppercase tracking-[.2em] text-[#087bff]">UXIT SENSI · Admin security</p>
        <h1 className="mt-3 text-2xl font-black">Change password</h1>
        <p className="mt-3 text-sm leading-6 text-[#718198]">Enter a new password and confirm it. Your signed-in administrator session is required. No Gmail verification.</p>
        <form onSubmit={changePassword} className="mt-6 space-y-4">
          <input
            type="password"
            required
            minLength={10}
            autoComplete="new-password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="New password (10+ characters)"
            className="w-full rounded-xl border border-[#d5e2f0] bg-white p-3 text-[#10213a]"
          />
          <input
            type="password"
            required
            minLength={10}
            autoComplete="new-password"
            value={confirm}
            onChange={e => setConfirm(e.target.value)}
            placeholder="Confirm new password"
            className="w-full rounded-xl border border-[#d5e2f0] bg-white p-3 text-[#10213a]"
          />
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          {message && <p role="status" className="text-sm text-emerald-700">{message}</p>}
          <button disabled={loading} className="w-full rounded-xl bg-[#087bff] p-3 font-black text-white hover:bg-[#0564dc] disabled:opacity-50">
            {loading ? "Updating..." : "Change password"}
          </button>
        </form>
        <Link href="/admin" className="mt-5 inline-block text-sm text-[#087bff]">Back to dashboard</Link>
      </section>
    </main>
  );
}
