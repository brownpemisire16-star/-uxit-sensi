"use client";

import { useState } from "react";
import Link from "next/link";

export default function ResetAdminPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function updatePassword(event: React.FormEvent<HTMLFormElement>) {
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

      if (!response.ok) setError(result.error || "Password update failed.");
      else {
        setMessage("Your password has been updated. You can now sign in.");
        setPassword("");
        setConfirm("");
      }
    } catch {
      setError("Could not contact the server. Please try again.");
    }
    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-[#080d12] px-4 py-12 text-[#edf7fa]">
      <section className="mx-auto mt-10 max-w-md rounded-3xl border border-[#263d48] bg-[#111d25] p-7">
        <h1 className="text-2xl font-black">Choose a new password</h1>
        <form onSubmit={updatePassword} className="mt-6 space-y-4">
          <input type="password" required minLength={10} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="New password (10+ characters)" className="w-full rounded-xl border border-[#35515d] bg-[#08131a] p-3 text-white" />
          <input type="password" required autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Confirm new password" className="w-full rounded-xl border border-[#35515d] bg-[#08131a] p-3 text-white" />
          {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
          {message && <p className="text-sm text-emerald-300">{message}</p>}
          <button disabled={loading} className="w-full rounded-xl bg-[#20d9e8] p-3 font-black text-[#061216]">{loading ? "Updating..." : "Update password"}</button>
        </form>
        <Link href="/admin/login" className="mt-5 inline-block text-sm text-[#20d9e8]">Back to sign in</Link>
      </section>
    </main>
  );
}
