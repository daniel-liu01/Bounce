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

function SettingsIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="3" />
      <path
        d="M12 3.2v2.1M12 18.7v2.1M3.2 12h2.1M18.7 12h2.1M5.8 5.8l1.5 1.5M16.7 16.7l1.5 1.5M18.2 5.8l-1.5 1.5M7.3 16.7l-1.5 1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AppNav() {
  const pathname = usePathname();
  const onToday = pathname === "/";
  const onCalendar = pathname === "/calendar" || pathname.startsWith("/calendar/");
  const onSettings = pathname === "/settings" || pathname.startsWith("/settings/");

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
        <span className="text-[length:var(--label)]">Today</span>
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
        <span className="text-[length:var(--label)]">Calendar</span>
      </Link>
      <Link
        href="/settings"
        aria-current={onSettings ? "page" : undefined}
        transitionTypes={onSettings ? ["nav-back"] : ["nav-forward"]}
        className={`flex w-16 flex-col items-center gap-1 ${
          onSettings ? "text-foreground" : "text-muted"
        }`}
      >
        <SettingsIcon />
        <span className="text-[length:var(--label)]">Settings</span>
      </Link>
    </nav>
  );
}
