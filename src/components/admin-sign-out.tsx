"use client";

import { createClient } from "@/lib/supabase/client";

export default function AdminSignOut() {
  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/admin/login";
  }

  return <button onClick={signOut} className="rounded-xl border border-[#35515d] px-4 py-2 text-sm font-bold text-[#edf7fa] hover:border-[#20d9e8]">Sign out</button>;
}
