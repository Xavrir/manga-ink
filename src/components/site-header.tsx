"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { SettingsIcon, UserIcon } from "@/components/ui-icons";

const navItems = [
  { href: "/", label: "Browse" },
  { href: "/search", label: "Search" },
  { href: "/library", label: "Library" },
  { href: "/random", label: "Random" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="fixed top-0 z-50 w-full page-layer bg-[rgba(14,14,13,0.8)] shadow-[0_32px_32px_rgba(143,163,130,0.08)] backdrop-blur-xl">
      <div className="flex items-center justify-between gap-6 px-4 py-4 sm:px-8 lg:px-10">
        <div className="flex items-center gap-8 lg:gap-12">
          <Link href="/" className="text-2xl font-display italic text-[var(--primary)]">
            Inkmori
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`border-b-2 pb-1 font-display text-base font-medium tracking-tight transition-colors duration-300 ${
                  pathname === item.href ? "nav-link-active" : "border-transparent text-[var(--paper-muted)] hover:text-[var(--foreground)]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3 text-[var(--primary)] sm:gap-5">
          <button
            type="button"
            className="rounded-lg p-2 text-[var(--paper-muted)] transition duration-300 hover:bg-[var(--surface-highest)] hover:text-[var(--foreground)]"
            aria-label="Reader settings"
          >
            <SettingsIcon className="h-5 w-5" />
          </button>
          <button
            type="button"
            className="rounded-lg p-2 text-[var(--paper-muted)] transition duration-300 hover:bg-[var(--surface-highest)] hover:text-[var(--foreground)]"
            aria-label="Profile"
          >
            <UserIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
