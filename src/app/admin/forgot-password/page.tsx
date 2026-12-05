"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ForgotAdminPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendReset(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/admin/reset-password`,
    });

    if (error) setError("Could not send the reset email. Check the address and Supabase email settings.");
    else setMessage("If this address is registered, a password reset email will arrive shortly.");
    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-[#080d12] px-4 py-12 text-[#edf7fa]">
      <section className="mx-auto mt-10 max-w-md rounded-3xl border border-[#263d48] bg-[#111d25] p-7">
        <h1 className="text-2xl font-black">Reset admin password</h1>
        <p className="mt-3 text-sm leading-6 text-[#91a7b0]">Enter the approved administrator email to request a secure reset link.</p>
        <form onSubmit={sendReset} className="mt-6 space-y-4">
          <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Administrator Gmail" className="w-full rounded-xl border border-[#35515d] bg-[#08131a] p-3 text-white" />
          {message && <p className="text-sm text-emerald-300">{message}</p>}
          {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
          <button disabled={loading} className="w-full rounded-xl bg-[#20d9e8] p-3 font-black text-[#061216]">{loading ? "Sending..." : "Send reset email"}</button>
        </form>
        <Link href="/admin/login" className="mt-5 inline-block text-sm text-[#20d9e8]">Back to admin sign in</Link>
      </section>
    </main>
  );
}
