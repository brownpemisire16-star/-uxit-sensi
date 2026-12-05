"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  DEFAULT_PLATFORM_SETTINGS,
  type PlatformSettings,
} from "@/lib/site-settings";

type NavLink = { label: string; href: string };

export default function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState<PlatformSettings>(
    DEFAULT_PLATFORM_SETTINGS
  );

  useEffect(() => {
    let active = true;

    fetch("/api/site-settings", { cache: "no-store" })
      .then((response) => response.json())
      .then((result) => {
        if (active && result.settings) {
          setSettings(result.settings);

          if (result.settings.site?.siteTitle) {
            document.title = `${result.settings.site.siteTitle} | Free Fire Sensitivity Generator`;
          }
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  if (pathname === "/") return null;

  const links: NavLink[] = [
    ...(settings.features.generator
      ? [{ label: "Generator", href: "/generator" }]
      : []),
    ...(settings.features.devices
      ? [{ label: "Devices", href: "/devices" }]
      : []),
    ...(settings.features.research
      ? [{ label: "Research", href: "/research" }]
      : []),
    ...(settings.features.evidence
      ? [{ label: "Evidence", href: "/evidence" }]
      : []),
    ...(settings.features.tools
      ? [{ label: "Gaming Tools", href: "/tools" }]
      : []),
    ...(settings.features.community
      ? [{ label: "Community", href: "/community" }]
      : []),
    ...settings.customFeatures
      .filter((feature) => feature.enabled)
      .map((feature) => ({
        label: feature.title,
        href: feature.href,
      })),
    ...(settings.features.savedProfiles
      ? [{ label: "Saved Profiles", href: "/saved" }]
      : []),
    ...(settings.features.profile
      ? [{ label: "My Profile", href: "/profile" }]
      : []),
    { label: "Pricing", href: "/pricing" },
    { label: "Help", href: "/help" },
  ];

  const allLinks: NavLink[] = [
    { label: "Home", href: "/" },
    ...links,
    { label: "Terms", href: "/terms" },
    { label: "Privacy", href: "/privacy" },
  ];

  const linkClass = (href: string, mobile = false) => {
    const active =
      href === "/" ? pathname === "/" : pathname.startsWith(href);

    return mobile
      ? `rounded-xl px-4 py-3 text-sm font-bold transition ${
          active
            ? "bg-[#eaf4ff] text-[#087bff]"
            : "text-[#435873] hover:bg-[#f5f9fe] hover:text-[#087bff]"
        }`
      : `whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition ${
          active
            ? "bg-[#eaf4ff] text-[#087bff]"
            : "text-[#66758b] hover:bg-[#f5f9fe] hover:text-[#087bff]"
        }`;
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#dce8f5] bg-white/95 shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2"
          onClick={() => setOpen(false)}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#087bff] text-xl font-black text-white shadow-md shadow-[#087bff]/20">
            U
          </span>
          <span className="text-lg font-extrabold tracking-tight text-[#10213a]">
            UXIT <span className="text-[#087bff]">SENSI</span>
          </span>
        </Link>

        <nav
          className="hidden flex-wrap items-center justify-center gap-2 lg:flex"
          aria-label="Main navigation"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap rounded-lg border border-[#cfe3fa] bg-[#f5f9fe] px-3 py-2 text-xs font-extrabold text-[#245078] transition hover:border-[#087bff] hover:bg-[#eaf4ff] hover:text-[#087bff]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          {settings.features.savedProfiles && (
            <Link
              href="/saved"
              className="rounded-lg px-3 py-2 text-xs font-bold text-[#66758b] transition hover:bg-[#f5f9fe] hover:text-[#087bff]"
            >
              Saved
            </Link>
          )}

          {settings.features.generator && (
            <Link
              href="/generator"
              className="rounded-lg bg-[#087bff] px-4 py-2.5 text-xs font-black text-white transition hover:bg-[#0564dc]"
            >
              Get Started
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          className="rounded-xl border border-[#d5e2f0] bg-white px-3 py-2 text-xl font-bold text-[#087bff] transition hover:bg-[#f5f9fe] lg:hidden"
        >
          {open ? "×" : "☰"}
        </button>
      </div>

      {open && (
        <nav
          className="border-t border-[#dce8f5] bg-white px-4 py-3 lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-2 sm:grid-cols-3">
            {allLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center justify-center rounded-lg border border-[#cfe3fa] bg-[#f5f9fe] px-3 py-2 text-center text-xs font-extrabold text-[#245078] transition hover:border-[#087bff] hover:bg-[#eaf4ff] hover:text-[#087bff]"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
