import Link from "next/link";

export function StepHeader({
  step,
  title,
  href,
  onBack,
}: {
  step: string;
  title: string;
  href: string;
  onBack?: () => void;
}) {
  return (
    <header className="flex items-center gap-3">
      <Link
        href={href}
        aria-label="Back"
        transitionTypes={["nav-back"]}
        onClick={onBack}
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface text-foreground shadow-[0_2px_8px_rgba(51,67,62,0.08)]"
      >
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
          <path
            d="M14.5 6.5 9 12l5.5 5.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </Link>
      <div>
        {step ? (
          <p className="text-[length:var(--label)] font-medium tracking-[0.16em] text-muted uppercase">
            {step}
          </p>
        ) : null}
        <h1 className="text-[1.7rem] leading-tight font-semibold text-foreground">
          {title}
        </h1>
      </div>
    </header>
  );
}
