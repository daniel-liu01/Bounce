import { BottomNav } from "@/components/bottom-nav";
import { TaskPile } from "@/components/task-pile";
import { TodayDate } from "@/components/today-date";
import { todayTasks } from "@/lib/today-tasks";

export default function Home() {
  const count = todayTasks.length;
  const countLabel = `${count} ${count === 1 ? "task" : "tasks"}`;

  return (
    <main className="flex min-h-dvh flex-col">
      <header className="px-7 pt-8">
        <div className="flex items-center justify-between gap-4">
          <TodayDate />
          <button
            type="button"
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
          </button>
        </div>
        <div className="mt-8 flex items-baseline justify-between">
          <h1 className="text-xl font-medium tracking-[-0.02em] text-foreground">
            Today
          </h1>
          <p className="text-[15px] font-medium text-muted">{countLabel}</p>
        </div>
      </header>
      <div className="flex w-full flex-1 items-end pb-3">
        <TaskPile />
      </div>
      <BottomNav />
    </main>
  );
}
