"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { BallFace } from "@/components/ball-face";
import { ballById } from "@/lib/balls";

const DISMISS_MS = 1800;

export function TaskAddedScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const ballId = searchParams.get("ball");
  const ball = ballId ? ballById(ballId) : null;

  useEffect(() => {
    if (!ball) {
      router.replace("/", { transitionTypes: ["nav-back"] });
      return;
    }

    const timer = window.setTimeout(() => {
      router.replace("/", { transitionTypes: ["nav-back"] });
    }, DISMISS_MS);

    return () => window.clearTimeout(timer);
  }, [ball, router]);

  if (!ball) {
    return <main className="min-h-dvh bg-background" />;
  }

  return (
    <main
      className="flex min-h-dvh cursor-pointer flex-col items-center justify-center bg-background px-5 text-foreground"
      onClick={() => router.replace("/", { transitionTypes: ["nav-back"] })}
      role="status"
      aria-live="polite"
    >
      <BallFace ball={ball} className="size-36" />
      <p className="mt-6 text-center text-2xl font-semibold tracking-[-0.02em]">
        Task added!
      </p>
    </main>
  );
}
