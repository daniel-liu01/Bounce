import type { Metadata } from "next";
import { Suspense } from "react";
import { NewBallScreen } from "@/components/new-ball-screen";

export const metadata: Metadata = {
  title: "New ball",
};

export default function NewBallPage() {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-background" />}>
      <NewBallScreen />
    </Suspense>
  );
}
