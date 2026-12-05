import { requireAdmin } from "@/lib/supabase/admin";
import AdminControlCenter from "@/components/admin-control-center";
import AdminSignOut from "@/components/admin-sign-out";
import Link from "next/link";

export const instant = false;

export default async function AdminControlPage() {
  const { user } = await requireAdmin();

  return (
    <main className="min-h-screen bg-[#f7faff] px-4 py-8 text-[#10213a] sm:px-6">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dce8f5] bg-white p-4 shadow-sm sm:p-5">
          <div>
            <Link href="/admin" className="text-xs font-black uppercase tracking-[.18em] text-[#087bff]">UXIT SENSI · Admin</Link>
            <h1 className="mt-1 text-2xl font-black sm:text-3xl">Platform control centre</h1>
            <p className="mt-1 text-sm text-[#718198]">Signed in as {user.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/admin" className="rounded-xl border border-[#d5e2f0] px-3 py-2 text-sm font-bold text-[#275078]">Dashboard</Link>
            <AdminSignOut />
          </div>
        </header>
        <AdminControlCenter />
      </div>
    </main>
  );
}
