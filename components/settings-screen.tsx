"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppNav } from "@/components/app-nav";
import { clearDraft } from "@/lib/new-ball-draft";
import {
  readPreferences,
  writePreferences,
  type Preferences,
  type TextSize,
} from "@/lib/preferences";

function SettingSwitch({
  checked,
  label,
  onClick,
}: {
  checked: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onClick}
      className={`relative h-8 w-14 shrink-0 rounded-full transition-[background-color] duration-300 ease-in-out ${
        checked ? "bg-foreground" : "bg-[var(--switch)]"
      }`}
    >
      <span
        className={`absolute top-1 left-1 size-6 rounded-full shadow-[0_1px_3px_rgba(28,27,31,0.28)] ${
          checked ? "bg-[var(--on-foreground)]" : "bg-[var(--knob)]"
        }`}
        style={{
          transform: checked ? "translateX(1.5rem)" : "translateX(0)",
          transition: "transform 300ms ease-in-out, background-color 300ms ease-in-out",
        }}
      />
    </button>
  );
}

const textSizes: { id: TextSize; label: string }[] = [
  { id: "small", label: "Small" },
  { id: "default", label: "Default" },
  { id: "large", label: "Large" },
];

export function SettingsScreen() {
  const router = useRouter();
  const [preferences, setPreferences] = useState<Preferences>({
    textSize: "default",
    reduceMotion: false,
    darkMode: false,
  });
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setPreferences(readPreferences());
  }, []);

  function update(next: Preferences) {
    setPreferences(next);
    writePreferences(next);
  }

  function signOut() {
    clearDraft();
    setConfirming(false);
    router.push("/", { transitionTypes: ["nav-back"] });
  }

  return (
    <main className="flex min-h-dvh flex-col bg-background">
      <header className="px-7 pt-[60px]">
        <h1 className="-ml-0.5 text-[2.5rem] leading-none font-medium tracking-[-0.04em] text-foreground">
          Settings
        </h1>
      </header>

      <div className="mt-8 flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-5 pb-4">
        <section>
          <h2 className="px-1 text-[length:var(--label)] font-medium tracking-[0.14em] text-muted uppercase">
            About
          </h2>
          <div className="mt-2 rounded-[28px] bg-surface px-5 py-5 shadow-[0_8px_24px_rgba(51,67,62,0.05)]">
            <p className="text-lg font-medium text-foreground">Bounce</p>
            <p className="mt-1 text-[length:var(--copy-sm)] text-muted">Version 0.1.0</p>
          </div>
        </section>

        <section>
          <h2 className="px-1 text-[length:var(--label)] font-medium tracking-[0.14em] text-muted uppercase">
            Appearance
          </h2>
          <div className="mt-2 flex items-center justify-between gap-4 rounded-[28px] bg-surface px-5 py-5 shadow-[0_8px_24px_rgba(51,67,62,0.05)]">
            <div className="min-w-0">
              <p className="text-[length:var(--copy)] font-medium text-foreground">Dark mode</p>
              <p className="mt-1 text-[length:var(--copy-sm)] leading-relaxed text-muted">
                A darker screen for low light.
              </p>
            </div>
            <SettingSwitch
              checked={preferences.darkMode}
              label="Dark mode"
              onClick={() => update({ ...preferences, darkMode: !preferences.darkMode })}
            />
          </div>
        </section>

        <section>
          <h2 className="px-1 text-[length:var(--label)] font-medium tracking-[0.14em] text-muted uppercase">
            Accessibility
          </h2>
          <div className="mt-2 rounded-[28px] bg-surface px-5 py-5 shadow-[0_8px_24px_rgba(51,67,62,0.05)]">
            <p className="text-[length:var(--copy)] font-medium text-foreground">Text size</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {textSizes.map((size) => {
                const selected = preferences.textSize === size.id;
                return (
                  <button
                    key={size.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => update({ ...preferences, textSize: size.id })}
                    className={`h-11 rounded-full text-[length:var(--copy-sm)] font-medium ${
                      selected
                        ? "bg-foreground text-[var(--on-foreground)]"
                        : "bg-background text-foreground"
                    }`}
                  >
                    {size.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between gap-4 border-t border-foreground/10 pt-5">
              <div className="min-w-0">
                <p className="text-[length:var(--copy)] font-medium text-foreground">Reduce motion</p>
                <p className="mt-1 text-[length:var(--copy-sm)] leading-relaxed text-muted">
                  Skips page transitions and extra bounces.
                </p>
              </div>
              <SettingSwitch
                checked={preferences.reduceMotion}
                label="Reduce motion"
                onClick={() =>
                  update({ ...preferences, reduceMotion: !preferences.reduceMotion })
                }
              />
            </div>
          </div>
        </section>

        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="h-14 w-full rounded-full bg-surface text-[length:var(--copy)] font-medium text-foreground shadow-[0_8px_24px_rgba(51,67,62,0.05)]"
        >
          Sign out
        </button>
      </div>

      <div className="px-6 pt-2 pb-6">
        <AppNav />
      </div>

      {confirming ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
          <button
            type="button"
            aria-label="Cancel"
            onClick={() => setConfirming(false)}
            className="absolute inset-0 bg-ink/40"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="sign-out-title"
            className="relative w-full max-w-[360px] rounded-[32px] bg-background px-6 pt-7 pb-6 shadow-[0_18px_50px_rgba(28,27,31,0.18)]"
          >
            <h2
              id="sign-out-title"
              className="text-center text-2xl font-medium tracking-[-0.02em] text-foreground"
            >
              Sign out?
            </h2>
            <p className="mt-2 text-center text-[length:var(--copy)] leading-relaxed text-muted">
              Your tasks stay on this phone.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="h-14 rounded-full bg-surface text-base font-medium text-foreground"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={signOut}
                className="h-14 rounded-full bg-foreground text-base font-medium text-on-foreground"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
