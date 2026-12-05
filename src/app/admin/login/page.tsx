"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      setError("Sign-in failed. Check your email and password.");
      setLoading(false);
      return;
    }

    window.location.href = "/admin";
  }

  return (
    <main className="min-h-screen bg-[#080d12] px-4 py-12 text-[#edf7fa]">
      <section className="mx-auto mt-10 max-w-md rounded-3xl border border-[#263d48] bg-[#111d25] p-7">
        <p className="text-xs font-black uppercase tracking-[.2em] text-[#20d9e8]">UXIT SENSI · Private access</p>
        <h1 className="mt-3 text-3xl font-black">Admin sign in</h1>
        <p className="mt-3 text-sm leading-6 text-[#91a7b0]">This login is only for the approved platform administrator.</p>
        <form onSubmit={signIn} className="mt-7 space-y-4">
          <label className="block text-sm font-bold">Administrator Gmail
            <input type="email" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-[#35515d] bg-[#08131a] p-3 text-white outline-none focus:border-[#20d9e8]" />
          </label>
          <label className="block text-sm font-bold">Password
            <input type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-[#35515d] bg-[#08131a] p-3 text-white outline-none focus:border-[#20d9e8]" />
          </label>
          {error && <p role="alert" className="rounded-xl bg-red-950/50 p-3 text-sm text-red-300">{error}</p>}
          <button disabled={loading} className="w-full rounded-xl bg-[#20d9e8] px-5 py-3 font-black text-[#061216] disabled:opacity-50">{loading ? "Signing in..." : "Sign in securely"}</button>
        </form>
        <Link href="/admin/forgot-password" className="mt-5 inline-block text-sm font-bold text-[#20d9e8]">Forgot password?</Link>
      </section>
    </main>
  );
}
