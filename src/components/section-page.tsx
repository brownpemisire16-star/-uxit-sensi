import Link from "next/link";

type Card = {
  title: string;
  description: string;
  href?: string;
  tag?: string;
};

const pageLinks = [
  { label: "Home", href: "/" },
  { label: "Generator", href: "/generator" },
  { label: "Devices", href: "/devices" },
  { label: "Research", href: "/research" },
  { label: "Gaming Tools", href: "/tools" },
  { label: "Community", href: "/community" },
  { label: "Saved Profiles", href: "/saved" },
  { label: "My Profile", href: "/profile" },
  { label: "Help", href: "/help" },
  { label: "Admin", href: "/admin" },
];

export default function SectionPage({
  eyebrow,
  title,
  description,
  primaryLabel,
  primaryHref,
  cards,
  note,
}: {
  eyebrow: string;
  title: string;
  description: string;
  primaryLabel: string;
  primaryHref: string;
  cards: Card[];
  note: string;
}) {
  return (
    <main className="min-h-screen bg-[#080d12] text-[#edf7fa]">
      <section className="border-b border-[#203640] bg-[radial-gradient(ellipse_at_80%_20%,#12313b_0%,#0b1219_55%,#080d12_100%)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#20d9e8]">
            {eyebrow}
          </p>

          <h1 className="mt-4 max-w-3xl text-3xl font-black tracking-tight sm:text-5xl">
            {title}
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-7 text-[#91a7b0] sm:text-lg">
            {description}
          </p>

          <Link
            href={primaryHref}
            className="mt-7 inline-flex rounded-xl bg-[#20d9e8] px-5 py-3 text-sm font-black text-[#061216] transition hover:bg-[#63edf2]"
          >
            {primaryLabel} →
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <p className="text-xs font-bold uppercase tracking-widest text-[#20d9e8]">
          Explore this section
        </p>

        <h2 className="mb-6 mt-2 text-2xl font-extrabold">
          Available features
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const content = (
              <>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-bold">{card.title}</h3>

                  {card.tag && (
                    <span className="shrink-0 rounded-full border border-[#24505a] bg-[#15343c] px-2.5 py-1 text-[10px] font-bold text-[#20d9e8]">
                      {card.tag}
                    </span>
                  )}
                </div>

                <p className="mt-3 flex-1 text-sm leading-6 text-[#91a7b0]">
                  {card.description}
                </p>

                <span className="mt-5 inline-flex text-sm font-bold text-[#20d9e8]">
                  {card.href ? "Open feature →" : "Not active yet"}
                </span>
              </>
            );

            return card.href ? (
              <Link
                key={card.title}
                href={card.href}
                className="flex min-h-48 flex-col rounded-2xl border border-[#263d48] bg-[#111d25] p-5 shadow-lg shadow-black/10 transition hover:-translate-y-1 hover:border-[#20d9e8]/60 hover:bg-[#142630]"
              >
                {content}
              </Link>
            ) : (
              <article
                key={card.title}
                className="flex min-h-48 flex-col rounded-2xl border border-[#263d48] bg-[#111d25] p-5 shadow-lg shadow-black/10"
              >
                {content}
              </article>
            );
          })}
        </div>

        <div className="mt-8 rounded-2xl border border-[#24505a] bg-[#10252d] p-5 text-sm leading-6 text-[#c4e5e9]">
          <strong className="text-[#20d9e8]">Development status:</strong>{" "}
          {note}
        </div>

        <div className="mt-8 rounded-2xl border border-[#263d48] bg-[#111d25] p-5">
          <h2 className="text-lg font-extrabold">
            Continue exploring UXIT SENSI
          </h2>

          <p className="mt-2 text-sm text-[#91a7b0]">
            Move between the different sections of the platform.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {pageLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg border border-[#294752] px-3 py-2 text-xs font-bold text-[#20d9e8] transition hover:bg-[#15343c]"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-[#203640] bg-[#0b1219] px-4 py-7">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/" className="font-black text-[#edf7fa]">
              UXIT <span className="text-[#20d9e8]">SENSI</span>
            </Link>

            <p className="mt-1 text-xs text-[#8299a4]">
              Free Fire sensitivity recommendations for Android and iPhone.
            </p>
          </div>

          <Link href="/help" className="text-xs font-bold text-[#20d9e8]">
            Help and support →
          </Link>
        </div>
      </footer>
    </main>
  );
}
