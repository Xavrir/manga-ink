import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-layer mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 text-center">
      <div className="seal-badge rounded-[0.9rem] px-4 py-3 text-[0.72rem] font-mono uppercase tracking-[0.32em] text-[var(--paper)]">
        Lost folio
      </div>
      <h1 className="mt-8 font-display text-5xl text-[var(--ink)] sm:text-6xl">This shelf is empty.</h1>
      <p className="mt-4 max-w-xl text-base leading-8 text-[var(--ink-soft)]">
        The page you asked for is not in this edition. Return to the catalog and open another room.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-full border border-[var(--ink-line)] bg-[var(--surface)] px-5 py-3 text-[0.76rem] font-mono uppercase tracking-[0.28em] text-[var(--ink-soft)] transition duration-300 hover:border-[var(--shu-red)] hover:text-[var(--shu-red)]"
      >
        Back home
      </Link>
    </div>
  );
}
