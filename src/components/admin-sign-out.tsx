"use client";

import { createClient } from "@/lib/supabase/client";

export default function AdminSignOut() {
  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/admin/login";
  }

  return <button onClick={signOut} className="rounded-xl border border-[#d5e2f0] px-4 py-2 text-sm font-bold text-[#275078] hover:border-[#087bff]">Sign out</button>;
}
