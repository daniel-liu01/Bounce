import type { Metadata } from "next";
import { CalendarDayScreen } from "@/components/calendar-day-screen";
import { PageTransition } from "@/components/page-transition";

export const metadata: Metadata = {
  title: "Day",
};

export default function CalendarDayPage() {
  return (
    <PageTransition>
      <CalendarDayScreen />
    </PageTransition>
  );
}
