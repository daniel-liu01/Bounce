import type { Metadata } from "next";
import { NewBallScreen } from "@/components/new-ball-screen";

export const metadata: Metadata = {
  title: "New ball",
};

export default function NewBallPage() {
  return <NewBallScreen />;
}
