export default function MaintenancePage() {
  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-[#f5f9fe] px-4 py-16">
      <section className="w-full max-w-xl rounded-3xl border border-[#dce8f5] bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#eaf4ff] text-3xl">
          🛠️
        </div>

        <p className="mt-6 text-xs font-black uppercase tracking-[0.2em] text-[#087bff]">
          UXIT SENSI
        </p>

        <h1 className="mt-3 text-3xl font-black tracking-tight text-[#10213a] sm:text-4xl">
          We’ll be back soon
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#66758b]">
          UXIT SENSI is temporarily undergoing maintenance. Our team is
          working on improvements. Please check back soon.
        </p>

        <div className="mt-8 rounded-2xl bg-[#f5f9fe] px-5 py-4 text-sm font-semibold text-[#435873]">
          Thank you for your patience.
        </div>

        <p className="mt-7 text-sm font-semibold text-[#087bff]">
          Please check back soon.
        </p>
      </section>
    </main>
  );
}
