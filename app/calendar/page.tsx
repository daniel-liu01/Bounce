import type { Metadata } from "next";
import { CalendarScreen } from "@/components/calendar-screen";
import { PageTransition } from "@/components/page-transition";

export const metadata: Metadata = {
  title: "Calendar",
};

export default function CalendarPage() {
  return (
    <PageTransition>
      <CalendarScreen />
    </PageTransition>
  );
}
