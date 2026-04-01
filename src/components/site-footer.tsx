import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="page-layer mt-24 border-t border-[rgba(72,72,70,0.15)] bg-[rgba(14,14,13,0.9)] pb-16 pt-14">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:px-10">
        <div className="space-y-3">
          <p className="font-display text-2xl italic text-[var(--foreground)]">Inkmori</p>
          <p className="text-[0.72rem] uppercase tracking-[0.34em] text-[var(--paper-muted)]">
            The digital curator / quiet shelves, faster reading.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[0.72rem] uppercase tracking-[0.3em] text-[var(--paper-muted)]">
          <Link href="/">Browse</Link>
          <span className="h-1 w-1 rounded-full bg-[var(--outline)]" />
          <Link href="/search">Search</Link>
          <span className="h-1 w-1 rounded-full bg-[var(--outline)]" />
          <Link href="/library">Library</Link>
          <span className="h-1 w-1 rounded-full bg-[var(--outline)]" />
          <Link href="/search">Reading room</Link>
        </div>
      </div>
    </footer>
  );
}
