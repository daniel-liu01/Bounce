import type { Metadata } from "next";
import { PlaceBallScreen } from "@/components/place-ball-screen";
import { PageTransition } from "@/components/page-transition";

export const metadata: Metadata = {
  title: "Place the ball",
};

export default function PlaceBallPage() {
  return (
    <PageTransition>
      <PlaceBallScreen />
    </PageTransition>
  );
}
