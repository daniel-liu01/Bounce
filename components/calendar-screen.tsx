"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AppNav } from "@/components/app-nav";
import { BallFace } from "@/components/ball-face";
import { isBeforeDay, monthCells, startOfDay, WEEKDAYS } from "@/lib/calendar";
import { dateFromIso, isoDate, loadTasks, type SavedTask } from "@/lib/saved-tasks";

const MAX_DOTS = 4;
const UPCOMING_LIMIT = 3;

export function CalendarScreen() {
  const router = useRouter();
  const [tasks, setTasks] = useState<SavedTask[]>([]);
  const [today, setToday] = useState<Date | null>(null);
  const [visibleMonth, setVisibleMonth] = useState<Date | null>(null);

  useEffect(() => {
    const now = new Date();
    setToday(startOfDay(now));
    setVisibleMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setTasks(loadTasks().filter((task) => task.date));
  }, []);

  const cells = useMemo(
    () =>
      visibleMonth
        ? monthCells(visibleMonth.getFullYear(), visibleMonth.getMonth())
        : [],
    [visibleMonth],
  );

  const tasksByDate = useMemo(() => {
    const map = new Map<string, SavedTask[]>();
    for (const task of tasks) {
      if (!task.date) {
        continue;
      }
      const list = map.get(task.date);
      if (list) {
        list.push(task);
      } else {
        map.set(task.date, [task]);
      }
    }
    return map;
  }, [tasks]);

  const upcoming = useMemo(() => upcomingTasks(tasks, today), [tasks, today]);

  if (!today || !visibleMonth) {
    return <main className="min-h-dvh bg-background" />;
  }

  function shiftMonth(amount: number) {
    setVisibleMonth(
      (current) =>
        current
          ? new Date(current.getFullYear(), current.getMonth() + amount, 1)
          : current,
    );
  }

  return (
    <main className="flex min-h-dvh flex-col bg-background">
      <header className="px-7 pt-[60px]">
        <h1 className="-ml-0.5 text-[2.5rem] leading-none font-medium tracking-[-0.04em] text-foreground">
          Calendar
        </h1>
      </header>

      <div className="relative mx-5 mt-5 shrink-0">
        <BallFace
          ball="ball-1"
          className="pointer-events-none absolute -top-16 right-2 z-0 size-[7.125rem]"
        />
        <section className="relative z-10 rounded-[28px] bg-surface px-3 pt-3 pb-2 shadow-[0_8px_24px_rgba(51,67,62,0.05)]">
        <div className="flex items-center justify-between px-1">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => shiftMonth(-1)}
            className="flex size-9 items-center justify-center text-foreground"
          >
            <Chevron direction="left" />
          </button>
          <h2 className="text-base font-semibold text-foreground">
            {visibleMonth.toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </h2>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => shiftMonth(1)}
            className="flex size-9 items-center justify-center text-foreground"
          >
            <Chevron direction="right" />
          </button>
        </div>

        <div className="mt-3 grid grid-cols-7 text-center text-xs font-medium tracking-wide text-muted">
          {WEEKDAYS.map((day, index) => (
            <span key={`${day}-${index}`} className="py-0.5">
              {day}
            </span>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7">
          {cells.map((day) => {
            const key = isoDate(day);
            const inMonth = day.getMonth() === visibleMonth.getMonth();
            const past = isBeforeDay(day, today);
            const dayTasks = tasksByDate.get(key) ?? [];
            const dots = dayTasks.slice(0, MAX_DOTS);
            const isToday = key === isoDate(today);

            return (
              <button
                key={key}
                type="button"
                aria-label={day.toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
                onClick={() =>
                  router.push(`/calendar/${key}`, {
                    transitionTypes: ["nav-forward"],
                  })
                }
                className="flex w-full flex-col items-center justify-center gap-0.5 rounded-xl py-0.5"
              >
                <span
                  className={`flex size-8 items-center justify-center rounded-full text-sm ${
                    isToday
                      ? "bg-foreground font-medium text-on-foreground"
                      : past || !inMonth
                        ? "text-muted"
                        : "text-foreground"
                  }`}
                >
                  {day.getDate()}
                </span>
                <span className="flex h-2.5 items-center justify-center gap-0.5">
                  {dots.map((task) => (
                    <span
                      key={task.id}
                      className="size-1.5 rounded-full"
                      style={{ backgroundColor: task.color }}
                      aria-hidden="true"
                    />
                  ))}
                  {dayTasks.length > MAX_DOTS ? (
                    <span
                      className="size-1.5 rounded-full bg-muted"
                      aria-hidden="true"
                    />
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
        </section>
      </div>

      <section className="mt-6 min-h-0 flex-1 overflow-y-auto px-5 pb-4">
        <h2 className="text-xl font-medium tracking-[-0.02em] text-foreground">Upcoming</h2>
        {upcoming.length === 0 ? (
          <p className="mt-3 text-[length:var(--copy)] text-muted">Nothing coming up</p>
        ) : (
          <ul className="mt-3 overflow-hidden rounded-[28px] bg-surface shadow-[0_8px_24px_rgba(51,67,62,0.05)]">
            {upcoming.map((task, index) => {
              const name = task.name.trim() || "Untitled";
              const notes = task.notes.trim();
              const dateLabel = task.date ? formatUpcomingDate(task.date) : "";
              const timeLabel = task.time ? formatUpcomingTime(task.time) : "";

              return (
                <li
                  key={task.id}
                  className={index > 0 ? "border-t border-foreground/10" : undefined}
                >
                  <Link
                    href={`/calendar/${task.date}`}
                    transitionTypes={["nav-forward"]}
                    className="flex items-center gap-3 px-4 py-3"
                  >
                    <BallFace ball={task.ballId} className="size-14 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[length:var(--copy)] font-medium text-foreground">
                        {name}
                      </span>
                      {notes ? (
                        <span className="mt-0.5 block truncate text-sm text-muted">
                          {notes}
                        </span>
                      ) : null}
                      <span className="mt-0.5 block truncate text-[length:var(--copy-sm)] text-muted">
                        {dateLabel}
                        {timeLabel ? ` · ${timeLabel}` : ""}
                      </span>
                    </span>
                    <Chevron direction="right" className="size-5 shrink-0 text-muted" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="px-6 pt-2 pb-6">
        <AppNav />
      </div>
    </main>
  );
}

function upcomingTasks(tasks: SavedTask[], today: Date | null) {
  if (!today) {
    return [];
  }

  const todayKey = isoDate(today);
  return tasks
    .filter((task) => task.date && task.date > todayKey)
    .sort((a, b) => {
      const byDate = (a.date ?? "").localeCompare(b.date ?? "");
      if (byDate !== 0) {
        return byDate;
      }
      return (a.time ?? "99:99").localeCompare(b.time ?? "99:99");
    })
    .slice(0, UPCOMING_LIMIT);
}

function formatUpcomingDate(value: string) {
  const date = dateFromIso(value);
  if (!date) {
    return value;
  }

  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatUpcomingTime(value: string) {
  const match = /^(\d{2}):(\d{2})/.exec(value);
  if (!match) {
    return value;
  }

  const date = new Date();
  date.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function Chevron({
  direction,
  className = "size-6",
}: {
  direction: "left" | "right";
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d={direction === "left" ? "M14.5 6.5 9 12l5.5 5.5" : "M9.5 6.5 15 12l-5.5 5.5"}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
