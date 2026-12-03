"use client";

import { useEffect } from "react";
import { applyPreferences, readPreferences } from "@/lib/preferences";

export function PreferencesBoot() {
  useEffect(() => {
    applyPreferences(readPreferences());
  }, []);

  return null;
}
