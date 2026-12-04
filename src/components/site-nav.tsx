"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { label: "Home", href: "/" },
  { label: "Generator", href: "/generator" },
  { label: "Devices", href: "/devices" },
  { label: "Research", href: "/research" },
  { label: "Evidence Centre", href: "/evidence" },
  { label: "Gaming Tools", href: "/tools" },
  { label: "Community", href: "/community" },
  { label: "Help", href: "/help" },
  { label: "Admin", href: "/admin" },
];

export default function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  if (pathname === "/") return null;

  return (
    <header className="sticky top-0 z-50 border-b border-blue-100 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#087BFF] text-xl font-black text-white">
            U
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            UXIT <span className="text-[#087BFF]">SENSI</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 overflow-x-auto lg:flex" aria-label="Main navigation">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-blue-50 text-[#087BFF]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-[#087BFF]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href="/saved"
            className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-blue-50 hover:text-[#087BFF]"
          >
            Saved Profiles
          </Link>
          <Link
            href="/profile"
            className="rounded-lg bg-[#087BFF] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
          >
            My Profile
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          className="rounded-lg border border-blue-100 px-3 py-2 text-xl font-bold text-[#087BFF] lg:hidden"
        >
          {open ? "×" : "☰"}
        </button>
      </div>

      {open && (
        <nav
          className="border-t border-blue-100 bg-white px-4 py-3 lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {[...links, { label: "Saved Profiles", href: "/saved" }, { label: "My Profile", href: "/profile" }].map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-lg px-4 py-3 text-sm font-semibold ${
                    active
                      ? "bg-blue-50 text-[#087BFF]"
                      : "text-slate-700 hover:bg-slate-50"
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
