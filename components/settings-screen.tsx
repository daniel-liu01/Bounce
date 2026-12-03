import { AppNav } from "@/components/app-nav";

export function SettingsScreen() {
  return (
    <main className="flex min-h-dvh flex-col bg-background">
      <header className="px-7 pt-[60px]">
        <h1 className="-ml-0.5 text-[2.5rem] leading-none font-medium tracking-[-0.04em] text-foreground">
          Settings
        </h1>
      </header>

      <section className="mt-8 px-5">
        <div className="rounded-[28px] bg-white px-5 py-5 shadow-[0_8px_24px_rgba(51,67,62,0.05)]">
          <p className="text-[11px] font-medium tracking-[0.14em] text-muted uppercase">
            About
          </p>
          <p className="mt-2 text-lg font-medium text-foreground">Bounce</p>
          <p className="mt-1 text-[15px] leading-relaxed text-muted">
            Today&apos;s tasks, as balls.
          </p>
        </div>
      </section>

      <div className="mt-auto px-6 pt-2 pb-6">
        <AppNav />
      </div>
    </main>
  );
}
