"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppNav } from "@/components/app-nav";
import { TaskPile } from "@/components/task-pile";
import { TodayDate } from "@/components/today-date";
import { loadTasks, tasksForToday, type SavedTask } from "@/lib/saved-tasks";

export function HomeScreen() {
  const [tasks, setTasks] = useState<SavedTask[]>([]);

  useEffect(() => {
    setTasks(tasksForToday(loadTasks()));
  }, []);

  const countLabel = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;

  return (
    <main className="flex min-h-dvh flex-col">
      <header className="px-7 pt-8">
        <div className="flex items-end justify-between gap-4">
          <TodayDate />
          <Link
            href="/new"
            aria-label="Add task"
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-plus text-ink"
          >
            <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true">
              <path
                d="M12 5v14M5 12h14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </Link>
        </div>
        <div className="mt-8 flex items-baseline justify-between">
          <h1 className="text-xl font-medium tracking-[-0.02em] text-foreground">
            Today
          </h1>
          <p className="text-[15px] font-medium text-muted">{countLabel}</p>
        </div>
      </header>
      <div className="flex w-full flex-1 items-end pb-3">
        <TaskPile tasks={tasks} />
      </div>
      <div className="px-6 pb-6">
        <AppNav />
      </div>
    </main>
  );
}
