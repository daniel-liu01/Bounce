import type { Metadata } from "next";
import { Suspense } from "react";
import { CalendarDayScreen } from "@/components/calendar-day-screen";
import { PageTransition } from "@/components/page-transition";

export const metadata: Metadata = {
  title: "Day",
};

export default function CalendarDayPage() {
  return (
    <PageTransition>
      <Suspense fallback={null}>
        <CalendarDayScreen />
      </Suspense>
    </PageTransition>
  );
}
