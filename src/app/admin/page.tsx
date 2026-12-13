import Link from "next/link";
import AdminGenerationPayments from "@/components/admin-generation-payments";
import { requireAdmin } from "@/lib/supabase/admin";
import AdminSignOut from "@/components/admin-sign-out";
import AdminModeration from "@/components/admin-moderation";
import AdminPushNotifications from "@/components/admin-push-notifications";
import AdminLicences from "@/components/admin-licences";

export const instant = false;

export default async function AdminPage() {
  const { user } = await requireAdmin();

  return (
    <main className="min-h-screen bg-[#f7faff] px-4 py-8 text-[#10213a] sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dce8f5] bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-black uppercase tracking-[.2em] text-[#087bff]">UXIT SENSI · Private control centre</p>
            <h1 className="mt-2 text-3xl font-black sm:text-4xl">Admin Dashboard</h1>
            <p className="mt-2 text-sm text-[#718198]">Signed in as {user.email}</p>
          </div>
          <AdminSignOut />
        </header>

        <section className="mt-5 rounded-2xl border border-[#dce8f5] bg-white p-5 shadow-sm">
          <h2 className="font-black text-[#087bff]">Administrator security</h2>
          <p className="mt-2 text-sm leading-6 text-[#718198]">This private dashboard is restricted to the approved administrator. Player pages remain public and do not require accounts.</p>
          <Link href="/admin/change-password" className="mt-4 inline-flex rounded-xl border border-[#087bff] px-4 py-2.5 text-sm font-bold text-[#087bff] hover:bg-[#f1f8ff]">Change password</Link>
        </section>

        <section className="mt-5 grid gap-3 sm:grid-cols-2">
          <Link href="/admin/control" className="rounded-2xl border border-[#cfe3fa] bg-white p-5 shadow-sm transition hover:border-[#087bff]">
            <p className="text-xs font-black uppercase tracking-widest text-[#087bff]">Platform settings</p>
            <h2 className="mt-2 text-xl font-black">Open control centre →</h2>
            <p className="mt-2 text-sm leading-6 text-[#718198]">Manage website text, pricing, feature switches, legal pages and configurable feature entries.</p>
          </Link>
          <Link href="/pricing" className="rounded-2xl border border-[#dce8f5] bg-white p-5 shadow-sm transition hover:border-[#087bff]">
            <p className="text-xs font-black uppercase tracking-widest text-[#087bff]">Public site</p>
            <h2 className="mt-2 text-xl font-black">View pricing page →</h2>
            <p className="mt-2 text-sm leading-6 text-[#718198]">Check the public prices configured in the control centre.</p>
          </Link>
        </section>

        <AdminPushNotifications />

        <AdminLicences />

        <div id="payments" className="mt-8">
          <h2 className="text-xl font-black">Generation payment approvals</h2>
          <p className="mt-1 text-sm text-[#718198]">Review submitted payment proofs and approve or reject generation requests.</p>
          <AdminGenerationPayments />
        </div>

        <div id="moderation" className="mt-8">
          <h2 className="text-xl font-black">Evidence and sensitivity moderation</h2>
          <p className="mt-1 text-sm text-[#718198]">Review submissions and decide which records are approved for public use.</p>
          <AdminModeration />
        </div>

        <div className="mt-8 flex flex-wrap gap-4 text-sm font-bold text-[#087bff]">
          <Link href="/devices">Device catalogue</Link>
          <Link href="/research">Research centre</Link>
          <Link href="/">Public website</Link>
        </div>
      </div>
    </main>
  );
}
