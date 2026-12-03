"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BallFace } from "@/components/ball-face";
import { StepHeader } from "@/components/step-header";
import { balls, pickNextBall } from "@/lib/balls";
import { clearDraft, readDraft, writeDraft } from "@/lib/new-ball-draft";
import { loadTasks, updateTask } from "@/lib/saved-tasks";

function MicIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        d="M12 14.5a3 3 0 0 0 3-3v-5a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M7 11.5a5 5 0 0 0 10 0M12 16.5v3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function NewBallScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editTaskId = searchParams.get("task") ?? undefined;
  const [ball, setBall] = useState(balls[0]);
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [taskId, setTaskId] = useState<string | undefined>();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(false);

    if (editTaskId) {
      const draft = readDraft();
      const saved = loadTasks().find((task) => task.id === editTaskId);
      const source =
        draft?.taskId === editTaskId
          ? draft
          : saved
            ? {
                name: saved.name,
                notes: saved.notes,
                ballId: saved.ballId,
                taskId: saved.id,
              }
            : null;
      const savedBall = source
        ? balls.find((item) => item.id === source.ballId)
        : undefined;

      if (source && savedBall) {
        setName(source.name);
        setNotes(source.notes);
        setBall(savedBall);
        setTaskId(editTaskId);
        writeDraft({
          name: source.name,
          notes: source.notes,
          ballId: savedBall.id,
          taskId: editTaskId,
        });
        setReady(true);
        return;
      }
    }

    const draft = readDraft();
    if (draft?.taskId) {
      clearDraft();
    }

    const freshDraft = draft && !draft.taskId ? draft : null;
    const savedBall = freshDraft
      ? balls.find((item) => item.id === freshDraft.ballId)
      : undefined;

    if (freshDraft && savedBall) {
      setName(freshDraft.name);
      setNotes(freshDraft.notes);
      setBall(savedBall);
      setTaskId(undefined);
      writeDraft({
        name: freshDraft.name,
        notes: freshDraft.notes,
        ballId: savedBall.id,
      });
    } else {
      const next = pickNextBall();
      setName("");
      setNotes("");
      setBall(next);
      setTaskId(undefined);
      writeDraft({ name: "", notes: "", ballId: next.id });
    }

    setReady(true);
  }, [editTaskId]);

  useEffect(() => {
    if (!ready) {
      return;
    }

    writeDraft({ name: name.trim(), notes: notes.trim(), ballId: ball.id, taskId });
  }, [ready, name, notes, ball, taskId]);

  return (
    <main className="flex min-h-dvh flex-col bg-background px-5 pt-6 text-foreground">
      <StepHeader
        step={taskId ? "" : "Step 1 of 2"}
        title={taskId ? "Edit" : "New Task"}
        href="/"
        onBack={taskId ? () => clearDraft() : undefined}
      />

      <BallFace ball={ball} className="mx-auto mt-14 size-28" />

      <form
        className="mt-8 flex flex-col gap-4"
        action={taskId ? undefined : "/new/place"}
        onSubmit={(event) => {
          if (!taskId) {
            return;
          }

          event.preventDefault();
          updateTask(taskId, { name: name.trim(), notes: notes.trim(), ballId: ball.id });
          clearDraft();
          router.push("/", { transitionTypes: ["nav-back"] });
        }}
      >
        <label className="block">
          <span className="mb-2 block text-[length:var(--label)] font-medium tracking-[0.14em] text-muted uppercase">
            Name
          </span>
          <span className="flex items-center rounded-full border border-foreground/25 bg-surface py-1 pr-1.5 pl-4">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Call the dentist"
              className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
            />
            <button
              type="button"
              aria-label="Dictate name"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-plus text-foreground"
            >
              <MicIcon />
            </button>
          </span>
        </label>

        <label className="block">
          <span className="mb-2 block text-[length:var(--label)] font-medium tracking-[0.14em] text-muted uppercase">
            Notes <span className="tracking-[0.08em]">(optional)</span>
          </span>
          <span className="flex items-center rounded-full border border-foreground/10 bg-surface py-1 pr-1.5 pl-4">
            <input
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Anything worth remembering"
              className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
            />
            <button
              type="button"
              aria-label="Dictate notes"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-plus text-foreground"
            >
              <MicIcon />
            </button>
          </span>
        </label>

        <button
          type="submit"
          onPointerDown={(event) => {
            if (event.button !== 0) {
              return;
            }

            const nextName = name.trim();
            const nextNotes = notes.trim();
            writeDraft({
              name: nextName,
              notes: nextNotes,
              ballId: ball.id,
              taskId,
            });
            if (taskId) {
              updateTask(taskId, { name: nextName, notes: nextNotes, ballId: ball.id });
              clearDraft();
              router.push("/", { transitionTypes: ["nav-back"] });
              return;
            }
            router.push("/new/place", { transitionTypes: ["nav-forward"] });
          }}
          className="relative z-10 mt-2 flex h-14 w-full cursor-pointer items-center justify-center rounded-full bg-foreground text-lg font-medium text-on-foreground"
        >
          {taskId ? "Save" : "Continue"}
        </button>
      </form>
    </main>
  );
}
