"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function TodayIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <path
        d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <rect x="4" y="5.5" width="16" height="14.5" rx="2" />
      <path d="M4 10h16M8 3.5v3.5M16 3.5v3.5" strokeLinecap="round" />
    </svg>
  );
}

function AnytimeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.4" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4" />
    </svg>
  );
}

export function AppNav() {
  const pathname = usePathname();
  const onToday = pathname === "/";
  const onCalendar = pathname === "/calendar" || pathname.startsWith("/calendar/");

  return (
    <nav
      aria-label="Primary"
      className="mx-auto flex w-full max-w-[320px] items-end justify-around rounded-full bg-white px-3 pt-3 pb-2.5 shadow-[0_8px_24px_rgba(51,67,62,0.08)]"
    >
      <Link
        href="/"
        aria-current={onToday ? "page" : undefined}
        transitionTypes={["nav-back"]}
        className={`flex w-16 flex-col items-center gap-1 ${
          onToday ? "text-foreground" : "text-muted"
        }`}
      >
        <TodayIcon />
        <span className="text-[11px]">Today</span>
      </Link>
      <Link
        href="/calendar"
        aria-current={onCalendar ? "page" : undefined}
        transitionTypes={onCalendar ? ["nav-back"] : ["nav-forward"]}
        className={`flex w-16 flex-col items-center gap-1 ${
          onCalendar ? "text-foreground" : "text-muted"
        }`}
      >
        <CalendarIcon />
        <span className="text-[11px]">Calendar</span>
      </Link>
      <button type="button" className="flex w-16 flex-col items-center gap-1 text-muted">
        <AnytimeIcon />
        <span className="text-[11px]">Anytime</span>
      </button>
    </nav>
  );
}
