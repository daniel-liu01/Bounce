export const PREFERENCES_KEY = "bounce-preferences";

export type TextSize = "small" | "default" | "large";

export type Preferences = {
  textSize: TextSize;
  reduceMotion: boolean;
  darkMode: boolean;
};

const defaults: Preferences = {
  textSize: "default",
  reduceMotion: false,
  darkMode: false,
};

export function readPreferences(): Preferences {
  if (typeof window === "undefined") {
    return defaults;
  }

  try {
    const raw = window.localStorage.getItem(PREFERENCES_KEY);
    if (!raw) {
      return defaults;
    }

    const parsed = JSON.parse(raw) as Partial<Preferences>;
    const textSize =
      parsed.textSize === "small" || parsed.textSize === "large" ? parsed.textSize : "default";

    return {
      textSize,
      reduceMotion: parsed.reduceMotion === true,
      darkMode: parsed.darkMode === true,
    };
  } catch {
    return defaults;
  }
}

export function applyPreferences(preferences: Preferences) {
  const root = document.documentElement;

  if (preferences.textSize === "default") {
    delete root.dataset.textSize;
  } else {
    root.dataset.textSize = preferences.textSize;
  }

  if (preferences.reduceMotion) {
    root.dataset.reduceMotion = "true";
  } else {
    delete root.dataset.reduceMotion;
  }

  if (preferences.darkMode) {
    root.dataset.theme = "dark";
  } else {
    delete root.dataset.theme;
  }
}

export function writePreferences(preferences: Preferences) {
  window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
  applyPreferences(preferences);
}

export function motionReduced() {
  return document.documentElement.dataset.reduceMotion === "true";
}
