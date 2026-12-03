"use client";

import { useEffect, useState } from "react";

export function TodayDate() {
  const [today, setToday] = useState<{ monthYear: string; day: string } | null>(
    null,
  );

  useEffect(() => {
    const now = new Date();
    setToday({
      monthYear: now.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      }),
      day: String(now.getDate()).padStart(2, "0"),
    });
  }, []);

  return (
    <div>
      <p className="text-[length:var(--copy)] font-light leading-none text-foreground">
        {today?.monthYear ?? "\u00a0"}
      </p>
      <p className="-ml-1.5 mt-1 text-[160px] font-medium leading-none tracking-[-0.045em] text-foreground">
        {today?.day ?? "\u00a0"}
      </p>
    </div>
  );
}
