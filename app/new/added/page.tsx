import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTransition } from "@/components/page-transition";
import { TaskAddedScreen } from "@/components/task-added-screen";

export const metadata: Metadata = {
  title: "Task added",
};

export default function TaskAddedPage() {
  return (
    <PageTransition variant="celebrate">
      <Suspense fallback={<main className="min-h-dvh bg-background" />}>
        <TaskAddedScreen />
      </Suspense>
    </PageTransition>
  );
}
