"use client";

import { useEffect } from "react";
import { BallFace } from "@/components/ball-face";
import type { SavedTask } from "@/lib/saved-tasks";

export function TaskOverlay({
  task,
  onClose,
  onComplete,
  onReschedule,
  onEdit,
}: {
  task: SavedTask;
  onClose: () => void;
  onComplete: () => void;
  onReschedule: () => void;
  onEdit: () => void;
}) {
  const title = task.name.trim() || "Untitled";
  const notes = task.notes.trim();

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-ink/40"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-overlay-title"
        aria-describedby={notes ? "task-overlay-notes" : undefined}
        className="relative w-full max-w-[360px] rounded-[32px] bg-background px-6 pt-8 pb-6 shadow-[0_18px_50px_rgba(28,27,31,0.18)]"
      >
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-full text-foreground"
        >
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
            <path
              d="M7 7l10 10M17 7 7 17"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <BallFace ball={task.ballId} className="mx-auto size-24" />
        <h2
          id="task-overlay-title"
          className="mt-5 text-center text-2xl font-medium tracking-[-0.02em] text-foreground"
        >
          {title}
        </h2>
        {notes ? (
          <p
            id="task-overlay-notes"
            className="mt-2 text-center text-[length:var(--copy)] leading-relaxed text-muted"
          >
            {notes}
          </p>
        ) : null}
        <button
          type="button"
          onClick={onEdit}
          className="mx-auto mt-3 flex h-9 items-center rounded-full bg-surface px-4 text-sm font-medium text-foreground"
        >
          Edit
        </button>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onReschedule}
            className="h-14 rounded-full bg-surface text-base font-medium text-foreground"
          >
            Reschedule
          </button>
          <button
            type="button"
            onClick={onComplete}
            className="h-14 rounded-full bg-foreground text-base font-medium text-on-foreground"
          >
            Complete
          </button>
        </div>
      </div>
    </div>
  );
}
