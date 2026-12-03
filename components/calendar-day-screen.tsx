"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppNav } from "@/components/app-nav";
import { TaskOverlay } from "@/components/task-overlay";
import { TaskPile } from "@/components/task-pile";
import { writeDraft } from "@/lib/new-ball-draft";
import {
  dateFromIso,
  isoDate,
  loadTasks,
  removeTask,
  tasksForDate,
  type SavedTask,
} from "@/lib/saved-tasks";

export function CalendarDayScreen() {
  const router = useRouter();
  const params = useParams<{ date: string }>();
  const dateKey = typeof params.date === "string" ? params.date : "";
  const day = dateFromIso(dateKey);

  const [tasks, setTasks] = useState<SavedTask[]>([]);
  const [selected, setSelected] = useState<SavedTask | null>(null);

  useEffect(() => {
    const parsed = dateFromIso(dateKey);
    if (!parsed) {
      router.replace("/calendar", { transitionTypes: ["nav-back"] });
      return;
    }

    const forDay = tasksForDate(loadTasks(), isoDate(parsed));
    setTasks(forDay);
    setSelected((current) =>
      current && forDay.some((task) => task.id === current.id) ? current : null,
    );
  }, [dateKey, router]);

  if (!day) {
    return <main className="min-h-dvh bg-background" />;
  }

  function refresh() {
    setTasks(tasksForDate(loadTasks(), dateKey));
  }

  function completeSelected() {
    if (!selected) {
      return;
    }

    removeTask(selected.id);
    setSelected(null);
    refresh();
  }

  function rescheduleSelected() {
    if (!selected) {
      return;
    }

    writeDraft({
      name: selected.name,
      notes: selected.notes,
      ballId: selected.ballId,
      taskId: selected.id,
    });
    setSelected(null);
    router.push("/new/place", { transitionTypes: ["nav-forward"] });
  }

  function editSelected() {
    if (!selected) {
      return;
    }

    writeDraft({
      name: selected.name,
      notes: selected.notes,
      ballId: selected.ballId,
      taskId: selected.id,
    });
    setSelected(null);
    router.push(`/new?task=${encodeURIComponent(selected.id)}`, {
      transitionTypes: ["nav-forward"],
    });
  }

  const openTask =
    selected && tasks.some((task) => task.id === selected.id) ? selected : null;
  const countLabel = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;
  const monthYear = day.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
  const dayNumber = String(day.getDate()).padStart(2, "0");
  const weekday = day.toLocaleDateString("en-US", { weekday: "long" });

  return (
    <main className="flex min-h-dvh flex-col">
      <header className="px-7 pt-6">
        <Link
          href="/calendar"
          aria-label="Back to calendar"
          transitionTypes={["nav-back"]}
          className="flex size-10 items-center justify-center rounded-full bg-surface text-foreground shadow-[0_2px_8px_rgba(51,67,62,0.08)]"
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

        <div className="mt-5">
          <p className="text-[length:var(--copy)] font-light leading-none text-foreground">
            {monthYear}
          </p>
          <p className="-ml-1.5 mt-1 text-[160px] font-medium leading-none tracking-[-0.045em] text-foreground">
            {dayNumber}
          </p>
        </div>

        <div className="mt-8 flex items-baseline justify-between">
          <h1 className="text-xl font-medium tracking-[-0.02em] text-foreground">
            {weekday}
          </h1>
          <p className="text-[length:var(--copy)] font-medium text-muted">{countLabel}</p>
        </div>
      </header>

      <div className="relative isolate min-h-0 w-full flex-1 overflow-hidden">
        <TaskPile tasks={tasks} onSelect={setSelected} />
      </div>

      <div className="px-6 pb-6">
        <AppNav />
      </div>

      {openTask ? (
        <TaskOverlay
          task={openTask}
          onClose={() => setSelected(null)}
          onComplete={completeSelected}
          onReschedule={rescheduleSelected}
          onEdit={editSelected}
        />
      ) : null}
    </main>
  );
}
