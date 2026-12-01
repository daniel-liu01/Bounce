import type { Metadata } from "next";
import { PlaceBallScreen } from "@/components/place-ball-screen";

export const metadata: Metadata = {
  title: "Place the ball",
};

export default function PlaceBallPage() {
  return <PlaceBallScreen />;
}
