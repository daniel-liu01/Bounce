import type { Metadata } from "next";
import { Suspense } from "react";
import { NewBallScreen } from "@/components/new-ball-screen";
import { PageTransition } from "@/components/page-transition";

export const metadata: Metadata = {
  title: "New Task",
};

export default function NewBallPage() {
  return (
    <PageTransition>
      <Suspense fallback={<main className="min-h-dvh bg-background" />}>
        <NewBallScreen />
      </Suspense>
    </PageTransition>
  );
}
