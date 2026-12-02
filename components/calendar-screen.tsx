"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AppNav } from "@/components/app-nav";
import { BallFace } from "@/components/ball-face";
import { isBeforeDay, monthCells, startOfDay, WEEKDAYS } from "@/lib/calendar";
import { isoDate, loadTasks, type SavedTask } from "@/lib/saved-tasks";

const MAX_DOTS = 4;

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
      <header className="px-7 pt-8">
        <h1 className="-ml-0.5 text-[2.5rem] leading-none font-medium tracking-[-0.04em] text-foreground">
          Calendar
        </h1>
      </header>

      <div className="relative mx-5 mt-4 flex min-h-0 flex-1 flex-col">
        <BallFace
          ball="ball-1"
          className="pointer-events-none absolute -top-16 right-2 z-0 size-[7.125rem]"
        />
        <section className="relative z-10 flex min-h-0 flex-1 flex-col rounded-[28px] bg-white px-3 py-4 shadow-[0_8px_24px_rgba(51,67,62,0.05)]">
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

        <div className="mt-1 grid flex-1 grid-cols-7 grid-rows-6 content-start">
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
                className="flex min-h-[3.4rem] w-full flex-col items-center justify-center gap-1 rounded-xl py-0.5"
              >
                <span
                  className={`flex size-9 items-center justify-center rounded-full text-base ${
                    isToday
                      ? "bg-foreground font-medium text-white"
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

      <div className="px-6 pt-6 pb-6">
        <AppNav />
      </div>
    </main>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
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
