"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { label: "Home", href: "/" },
  { label: "Generator", href: "/generator" },
  { label: "Devices", href: "/devices" },
  { label: "Research", href: "/research" },
  { label: "Evidence", href: "/evidence" },
  { label: "Gaming Tools", href: "/tools" },
  { label: "Community", href: "/community" },
  { label: "Help", href: "/help" },
  { label: "Admin", href: "/admin" },
];

export default function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  if (pathname === "/") return null;

  const allLinks = [
    ...links,
    { label: "Saved Profiles", href: "/saved" },
    { label: "My Profile", href: "/profile" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#203640] bg-[#0b1219]/95 shadow-lg shadow-black/10 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2"
          onClick={() => setOpen(false)}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#36e2ec]/30 bg-[#12323a] text-xl font-black text-[#20d9e8] shadow-lg shadow-[#20d9e8]/10">
            U
          </span>
          <span className="text-lg font-extrabold tracking-tight text-[#edf7fa]">
            UXIT <span className="text-[#20d9e8]">SENSI</span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-1 overflow-x-auto lg:flex"
          aria-label="Main navigation"
        >
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-[#15343c] text-[#20d9e8]"
                    : "text-[#9aabb5] hover:bg-[#14232c] hover:text-[#20d9e8]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <Link
            href="/saved"
            className="rounded-lg px-3 py-2 text-xs font-bold text-[#9aabb5] transition hover:bg-[#14232c] hover:text-[#20d9e8]"
          >
            Saved
          </Link>
          <Link
            href="/profile"
            className="rounded-lg bg-[#20d9e8] px-4 py-2.5 text-xs font-black text-[#061216] transition hover:bg-[#63edf2]"
          >
            My Profile
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          className="rounded-xl border border-[#294752] bg-[#12232b] px-3 py-2 text-xl font-bold text-[#20d9e8] transition hover:bg-[#193640] lg:hidden"
        >
          {open ? "×" : "☰"}
        </button>
      </div>

      {open && (
        <nav
          className="border-t border-[#203640] bg-[#0b1219] px-4 py-3 lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {allLinks.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-xl px-4 py-3 text-sm font-bold transition ${
                    active
                      ? "border border-[#24505a] bg-[#15343c] text-[#20d9e8]"
                      : "text-[#a5b6bf] hover:bg-[#14232c] hover:text-[#20d9e8]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
