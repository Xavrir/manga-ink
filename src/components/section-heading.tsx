type SectionHeadingProps = {
  label: string;
  title: string;
  description?: string;
};

export function SectionHeading({ label, title, description }: SectionHeadingProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 text-[0.72rem] uppercase tracking-[0.32em] text-[var(--paper-muted)]">
        <span>{label}</span>
        <div className="ink-divider flex-1" />
      </div>

      <div className="max-w-2xl space-y-3">
        <h2 className="brush-underline font-display text-3xl italic leading-tight text-[var(--foreground)] sm:text-4xl">
          {title}
        </h2>
        {description ? (
          <p className="max-w-xl text-sm leading-7 text-[var(--ink-soft)] sm:text-[0.96rem]">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
