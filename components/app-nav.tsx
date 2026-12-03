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
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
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
