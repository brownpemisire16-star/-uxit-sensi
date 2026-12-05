"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ChangeAdminPasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!currentPassword) return setError("Enter your current password.");
    if (password.length < 10) return setError("Use at least 10 characters.");
    if (password !== confirm) return setError("The passwords do not match.");

    setLoading(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user?.email) {
        setError("Your admin session has expired. Please sign in again.");
        setLoading(false);
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });

      if (signInError) {
        setError("Your current password is incorrect.");
        setLoading(false);
        return;
      }

      const response = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json();

      if (!response.ok) setError(result.error || "Password change failed.");
      else {
        setMessage("Password changed successfully.");
        setCurrentPassword("");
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
        <h1 className="text-2xl font-black">Change admin password</h1>
        <form onSubmit={changePassword} className="mt-6 space-y-4">
          <input type="password" required autoComplete="current-password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} placeholder="Current password" className="w-full rounded-xl border border-[#35515d] bg-[#08131a] p-3 text-white" />
          <input type="password" required minLength={10} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="New password (10+ characters)" className="w-full rounded-xl border border-[#35515d] bg-[#08131a] p-3 text-white" />
          <input type="password" required autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Confirm new password" className="w-full rounded-xl border border-[#35515d] bg-[#08131a] p-3 text-white" />
          {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
          {message && <p className="text-sm text-emerald-300">{message}</p>}
          <button disabled={loading} className="w-full rounded-xl bg-[#20d9e8] p-3 font-black text-[#061216]">{loading ? "Saving..." : "Change password"}</button>
        </form>
        <Link href="/admin" className="mt-5 inline-block text-sm text-[#20d9e8]">Back to dashboard</Link>
      </section>
    </main>
  );
}
