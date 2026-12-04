import Link from "next/link";

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-[#080d12] px-4 py-12">
      <div className="mx-auto max-w-4xl">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-[#20d9e8]">
          UXIT SENSI · Platform management
        </p>
        <h1 className="mt-3 text-3xl font-black text-[#edf7fa] sm:text-5xl">
          Evidence review
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[#91a7b0]">
          Public submissions are stored as pending evidence. Review and
          approve them through your private Supabase dashboard. This page
          does not expose administrative database access.
        </p>

        <section className="mt-8 rounded-3xl border border-[#263d48] bg-[#111d25] p-6">
          <h2 className="text-xl font-black text-[#edf7fa]">
            Review submissions
          </h2>
          <ol className="mt-5 list-decimal space-y-3 pl-5 text-sm leading-6 text-[#91a7b0]">
            <li>Open your UXIT SENSI project in Supabase.</li>
            <li>Open Table Editor and select evidence_submissions.</li>
            <li>Filter the status column to pending_review.</li>
            <li>Check each submission and its evidence source.</li>
            <li>Record your decision and review notes in the database.</li>
            <li>Only approved submissions appear in the public Evidence Centre.</li>
          </ol>
          <p className="mt-5 rounded-xl bg-[#10252d] p-4 text-sm leading-6 text-[#20d9e8]">
            Keep your Supabase dashboard credentials private. Never put a
            service-role or secret key in website code.
          </p>
          <Link
            href="/evidence"
            className="mt-6 inline-flex rounded-xl bg-[#20d9e8] px-5 py-3 text-sm font-bold text-[#061216] hover:bg-[#08aebe]"
          >
            Open Evidence Centre
          </Link>
        </section>
      </div>
    </main>
  );
}
