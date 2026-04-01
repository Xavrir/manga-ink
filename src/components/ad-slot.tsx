type AdSlotProps = {
  label: string;
  placement: string;
  size?: string;
  className?: string;
  compact?: boolean;
};

export function AdSlot({ label, placement, size = "Responsive", className = "", compact = false }: AdSlotProps) {
  return (
    <aside
      className={`rounded-[0.8rem] border border-[rgba(72,72,70,0.18)] bg-[linear-gradient(180deg,rgba(28,28,27,0.95),rgba(17,17,16,0.95))] p-6 shadow-[0_18px_50px_rgba(0,0,0,0.18)] ${className}`}
      data-ad-slot={placement}
      data-ad-size={size}
      aria-label={`${label} ad slot`}
    >
      <div className="flex items-center justify-between gap-4 text-[10px] uppercase tracking-[0.3em] text-[rgba(173,171,169,0.55)]">
        <span>Ad placement</span>
        <span>{size}</span>
      </div>

      <div className={`${compact ? "mt-4 space-y-3" : "mt-6 space-y-4"}`}>
        <p className={`${compact ? "text-xl" : "text-2xl"} font-display italic text-[var(--foreground)]`}>{label}</p>
        <p className="max-w-xl text-sm leading-7 text-[var(--ink-soft)]">
          Reserved integration point for early ad partners without turning the room into a disposable feed.
        </p>
        <div className="flex items-center justify-between text-xs uppercase tracking-[0.22em] text-[var(--primary)]">
          <span>{placement}</span>
          <span>Network-ready</span>
        </div>
      </div>
    </aside>
  );
}
