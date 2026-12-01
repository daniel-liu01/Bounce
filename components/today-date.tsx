"use client";

import { useEffect, useState } from "react";

export function TodayDate() {
  const [today, setToday] = useState<{ monthYear: string; day: number } | null>(
    null,
  );

  useEffect(() => {
    const now = new Date();
    setToday({
      monthYear: now.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      }),
      day: now.getDate(),
    });
  }, []);

  return (
    <div>
      <p className="text-[15px] font-medium leading-none text-foreground">
        {today?.monthYear ?? "\u00a0"}
      </p>
      <p className="mt-1 text-[160px] font-medium leading-none tracking-[-0.045em] text-foreground">
        {today?.day ?? "\u00a0"}
      </p>
    </div>
  );
}
