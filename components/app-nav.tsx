"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const iconProps = {
  viewBox: "0 0 24 24",
  className: "size-[22px]",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function TodayIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4.2 11.2 12 4.8l7.8 6.4V19a2.2 2.2 0 0 1-2.2 2.2H15v-5.2a1.4 1.4 0 0 0-1.4-1.4h-3.2a1.4 1.4 0 0 0-1.4 1.4v5.2H6.4A2.2 2.2 0 0 1 4.2 19v-7.8Z" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg {...iconProps}>
      <rect x="3.8" y="5.2" width="16.4" height="15" rx="4.2" />
      <path d="M3.8 10h16.4M8 3.4v3.2M16 3.4v3.2" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg {...iconProps}>
      <path d="M10.3 3.2h3.4l.4 2.2a6.6 6.6 0 0 1 1.6.9l2.1-.8 2.4 2.4-.8 2.1c.4.5.7 1 .9 1.6l2.2.4v3.4l-2.2.4a6.6 6.6 0 0 1-.9 1.6l.8 2.1-2.4 2.4-2.1-.8a6.6 6.6 0 0 1-1.6.9l-.4 2.2h-3.4l-.4-2.2a6.6 6.6 0 0 1-1.6-.9l-2.1.8-2.4-2.4.8-2.1a6.6 6.6 0 0 1-.9-1.6l-2.2-.4v-3.4l2.2-.4c.2-.6.5-1.1.9-1.6l-.8-2.1 2.4-2.4 2.1.8c.5-.4 1-.7 1.6-.9l.4-2.2Z" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}

function tabClass(active: boolean) {
  return `flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-[22px] px-2 py-2 ${
    active ? "bg-plus text-foreground" : "text-muted"
  }`;
}

function tabLabelClass(active: boolean) {
  return `text-[length:var(--label)] ${active ? "font-medium" : ""}`;
}

export function AppNav() {
  const pathname = usePathname();
  const onToday = pathname === "/";
  const onCalendar = pathname === "/calendar" || pathname.startsWith("/calendar/");
  const onSettings = pathname === "/settings" || pathname.startsWith("/settings/");

  return (
    <nav
      aria-label="Primary"
      className="mx-auto flex w-full max-w-[340px] items-center justify-between gap-1 rounded-full bg-surface p-1.5 shadow-[0_8px_24px_rgba(51,67,62,0.08)]"
    >
      <Link
        href="/"
        aria-current={onToday ? "page" : undefined}
        transitionTypes={["nav-back"]}
        className={tabClass(onToday)}
      >
        <TodayIcon />
        <span className={tabLabelClass(onToday)}>Today</span>
      </Link>
      <Link
        href="/calendar"
        aria-current={onCalendar ? "page" : undefined}
        transitionTypes={onCalendar ? ["nav-back"] : ["nav-forward"]}
        className={tabClass(onCalendar)}
      >
        <CalendarIcon />
        <span className={tabLabelClass(onCalendar)}>Calendar</span>
      </Link>
      <Link
        href="/settings"
        aria-current={onSettings ? "page" : undefined}
        transitionTypes={onSettings ? ["nav-back"] : ["nav-forward"]}
        className={tabClass(onSettings)}
      >
        <SettingsIcon />
        <span className={tabLabelClass(onSettings)}>Settings</span>
      </Link>
    </nav>
  );
}
