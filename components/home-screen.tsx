"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import { AppNav } from "@/components/app-nav";
import { TaskOverlay } from "@/components/task-overlay";
import { TaskPile } from "@/components/task-pile";
import { TodayDate } from "@/components/today-date";
import { clearDraft, readDraft, writeDraft } from "@/lib/new-ball-draft";
import { loadTasks, removeTask, tasksForToday, type SavedTask } from "@/lib/saved-tasks";

export function HomeScreen() {
  const router = useRouter();
  const [tasks, setTasks] = useState<SavedTask[]>([]);
  const [selected, setSelected] = useState<SavedTask | null>(null);

  useEffect(() => {
    const today = tasksForToday(loadTasks());
    setTasks(today);
    setSelected((current) =>
      current && today.some((task) => task.id === current.id) ? current : null,
    );
  }, []);

  function refresh() {
    setTasks(tasksForToday(loadTasks()));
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

  function startNewTask(event: MouseEvent<HTMLAnchorElement>) {
    // Always enter the create URL (no ?task=) and drop any abandoned edit draft.
    event.preventDefault();
    if (readDraft()?.taskId) {
      clearDraft();
    }
    router.push("/new", { transitionTypes: ["nav-forward"] });
  }

  const openTask =
    selected && tasks.some((task) => task.id === selected.id) ? selected : null;
  const countLabel = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;

  return (
    <main className="flex min-h-dvh flex-col">
      <header className="px-7 pt-[60px]">
        <div className="flex items-end justify-between gap-4">
          <TodayDate />
          <Link
            href="/new"
            aria-label="Add task"
            transitionTypes={["nav-forward"]}
            onClick={startNewTask}
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-plus text-foreground"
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
