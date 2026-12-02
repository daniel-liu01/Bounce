import { ViewTransition } from "react";

const settleEnter = {
  "nav-forward": "settle-forward",
  "nav-back": "settle-back",
  default: "settle-forward",
} as const;

const settleExit = {
  "nav-forward": "settle-forward",
  "nav-back": "settle-back",
  default: "none",
} as const;

const celebrateEnter = {
  "nav-forward": "celebrate",
  "nav-back": "settle-back",
  default: "celebrate",
} as const;

export function PageTransition({
  children,
  variant = "settle",
}: {
  children: React.ReactNode;
  variant?: "settle" | "celebrate";
}) {
  return (
    <ViewTransition
      enter={variant === "celebrate" ? celebrateEnter : settleEnter}
      exit={settleExit}
      default="none"
    >
      <div className="min-h-dvh bg-background">{children}</div>
    </ViewTransition>
  );
}
