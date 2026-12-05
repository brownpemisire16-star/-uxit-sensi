import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/admin";
import AdminSignOut from "@/components/admin-sign-out";
import AdminModeration from "@/components/admin-moderation";

export const instant = false;

export default async function AdminPage() {
  const { user } = await requireAdmin();

  return (
    <main className="min-h-screen bg-[#080d12] px-4 py-10 text-[#edf7fa]">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[.2em] text-[#20d9e8]">UXIT SENSI · Private control centre</p>
            <h1 className="mt-2 text-3xl font-black sm:text-4xl">Admin Dashboard</h1>
            <p className="mt-2 text-sm text-[#91a7b0]">Signed in as {user.email}</p>
          </div>
          <AdminSignOut />
        </div>

        <section className="mt-6 rounded-2xl border border-[#263d48] bg-[#111d25] p-5">
          <h2 className="font-black text-[#20d9e8]">Administrator security</h2>
          <p className="mt-2 text-sm text-[#91a7b0]">This private dashboard is restricted to the approved administrator. Player pages remain public and do not require accounts.</p>
          <Link href="/admin/change-password" className="mt-4 inline-flex rounded-xl border border-[#20d9e8] px-4 py-2 text-sm font-bold text-[#20d9e8]">Change password</Link>
        </section>

        <AdminModeration />

        <div className="mt-8 flex flex-wrap gap-4 text-sm">
          <Link href="/devices" className="text-[#20d9e8] underline">Device catalogue</Link>
          <Link href="/research" className="text-[#20d9e8] underline">Research centre</Link>
          <Link href="/" className="text-[#20d9e8] underline">Public website</Link>
        </div>
      </div>
    </main>
  );
}
