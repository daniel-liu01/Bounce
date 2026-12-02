"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BallFace } from "@/components/ball-face";
import { StepHeader } from "@/components/step-header";
import { rememberBall } from "@/lib/balls";
import { readDraft, clearDraft, type NewBallDraft } from "@/lib/new-ball-draft";
import { ballById, isoDate, loadTasks, saveTask, updateTask } from "@/lib/saved-tasks";

const weekdays = ["M", "T", "W", "T", "F", "S", "S"];

function monthCells(year: number, month: number) {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - lead);
  return Array.from({ length: 42 }, (_, index) => {
    return new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
  });
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4.5l2.5 1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PlaceBallScreen() {
  const router = useRouter();
  const [draft, setDraft] = useState<NewBallDraft | null>(null);
  const [mode, setMode] = useState<"day" | "anytime">("day");
  const [selected, setSelected] = useState<Date | null>(null);
  const [visibleMonth, setVisibleMonth] = useState<Date | null>(null);
  const [time, setTime] = useState("");

  useEffect(() => {
    const stored = readDraft();
    if (!stored) {
      router.replace("/new", { transitionTypes: ["nav-back"] });
      return;
    }

    const today = new Date();
    const existing = stored.taskId
      ? loadTasks().find((task) => task.id === stored.taskId)
      : undefined;
    const selectedDate = existing?.date ? dateFromIso(existing.date) : today;

    setDraft(stored);
    setMode(existing && !existing.date ? "anytime" : "day");
    setSelected(selectedDate);
    setVisibleMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
    setTime(existing?.time ?? "");
  }, [router]);

  const cells = useMemo(
    () =>
      visibleMonth
        ? monthCells(visibleMonth.getFullYear(), visibleMonth.getMonth())
        : [],
    [visibleMonth],
  );

  if (!draft || !selected || !visibleMonth) {
    return <main className="min-h-dvh bg-background" />;
  }

  const ball = ballById(draft.ballId);
  const dateLabel =
    mode === "anytime"
      ? "Anytime"
      : selected.toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
        });

  function shiftMonth(amount: number) {
    setVisibleMonth(
      (current) => new Date(current.getFullYear(), current.getMonth() + amount, 1),
    );
  }

  function confirm() {
    const date = mode === "anytime" ? null : isoDate(selected);
    const nextTime = time || null;

    if (draft.taskId) {
      updateTask(draft.taskId, { date, time: nextTime });
      clearDraft();
      router.push("/", { transitionTypes: ["nav-back"] });
      return;
    }

    saveTask({
      id: crypto.randomUUID(),
      name: draft.name,
      notes: draft.notes,
      ballId: ball.id,
      color: ball.color,
      date,
      time: nextTime,
    });
    rememberBall(ball.id);
    clearDraft();
    router.push(`/new/added?ball=${encodeURIComponent(ball.id)}`, {
      transitionTypes: ["nav-forward"],
    });
  }

  return (
    <main className="flex min-h-dvh flex-col bg-background px-5 pt-6 pb-8 text-foreground">
      <StepHeader
        step={draft.taskId ? "" : "Step 2 of 2"}
        title={draft.taskId ? "Reschedule" : "Place the ball"}
        href={draft.taskId ? "/" : "/new"}
      />

      <div className="mt-6 flex items-center gap-3">
        <BallFace ball={ball} className="size-14 shrink-0" />
        <div>
          <p className="font-medium">{draft.name}</p>
          <p className="text-sm text-muted">{dateLabel}</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          aria-pressed={mode === "day"}
          onClick={() => setMode("day")}
          className={`h-12 rounded-full text-sm font-medium ${
            mode === "day" ? "bg-foreground text-white" : "bg-white text-foreground"
          }`}
        >
          Pick a day
        </button>
        <button
          type="button"
          aria-pressed={mode === "anytime"}
          onClick={() => setMode("anytime")}
          className={`h-12 rounded-full text-sm font-medium ${
            mode === "anytime" ? "bg-foreground text-white" : "bg-white text-foreground"
          }`}
        >
          Anytime
        </button>
      </div>

      {mode === "day" ? (
        <section className="mt-4 rounded-[28px] bg-white px-4 py-4 shadow-[0_8px_24px_rgba(51,67,62,0.05)]">
          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => shiftMonth(-1)}
              className="flex size-8 items-center justify-center text-foreground"
            >
              <Chevron direction="left" />
            </button>
            <h2 className="text-base font-semibold">
              {visibleMonth.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </h2>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => shiftMonth(1)}
              className="flex size-8 items-center justify-center text-foreground"
            >
              <Chevron direction="right" />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-7 text-center text-[11px] font-medium tracking-wide text-muted">
            {weekdays.map((day, index) => (
              <span key={`${day}-${index}`}>{day}</span>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-7 justify-items-center">
            {cells.map((day) => {
              const inMonth = day.getMonth() === visibleMonth.getMonth();
              const selectedDay = isoDate(day) === isoDate(selected);
              return (
                <button
                  key={isoDate(day)}
                  type="button"
                  aria-pressed={selectedDay}
                  aria-label={day.toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                  onClick={() => {
                    setSelected(day);
                    if (!inMonth) {
                      setVisibleMonth(new Date(day.getFullYear(), day.getMonth(), 1));
                    }
                  }}
                  className={`flex size-9 items-center justify-center rounded-full text-sm ${
                    selectedDay
                      ? "bg-foreground font-medium text-white"
                      : inMonth
                        ? "text-foreground"
                        : "text-muted"
                  }`}
                >
                  {day.getDate()}
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      <label className="mt-5 block">
        <span className="mb-2 flex items-center gap-2 text-[11px] font-medium tracking-[0.14em] text-muted uppercase">
          <ClockIcon />
          Time <span className="tracking-[0.08em]">(optional)</span>
        </span>
        <span className="flex items-center rounded-full bg-white px-4">
          <input
            type="time"
            value={time}
            onChange={(event) => setTime(event.target.value)}
            aria-label="Time"
            className="h-12 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none"
          />
          <span className="text-muted">
            <ClockIcon />
          </span>
        </span>
      </label>

      <div className="mt-auto pt-8">
        <button
          type="button"
          onClick={confirm}
          className="h-14 w-full rounded-full bg-foreground text-lg font-medium text-white"
        >
          Confirm
        </button>
      </div>
    </main>
  );
}

function dateFromIso(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) {
    return new Date();
  }

  return new Date(year, month - 1, day);
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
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
