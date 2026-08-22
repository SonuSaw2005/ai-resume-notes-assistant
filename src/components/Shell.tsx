import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-accent text-primary-foreground">
              <Sparkles className="size-4" />
            </span>
            <span className="font-display text-lg font-semibold">Mentor AI</span>
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            <NavLink to="/resume" label="Resume" />
            <NavLink to="/notes" label="Notes" />
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-24 pt-10">{children}</main>
    </div>
  );
}

function NavLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
      activeProps={{ className: "bg-secondary text-foreground" }}
    >
      {label}
    </Link>
  );
}

export function StepRail({
  steps,
  current,
}: {
  steps: string[];
  current: number;
}) {
  return (
    <ol className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-3">
          <span
            className={
              "flex items-center gap-2 rounded-full border px-3 py-1.5 transition-colors " +
              (i <= current
                ? "border-primary/40 bg-primary/10 text-foreground"
                : "border-border text-muted-foreground")
            }
          >
            <span
              className={
                "flex size-5 items-center justify-center rounded-full text-[10px] font-semibold " +
                (i <= current
                  ? "bg-gradient-accent text-primary-foreground"
                  : "bg-secondary text-muted-foreground")
              }
            >
              {i + 1}
            </span>
            {s}
          </span>
          {i < steps.length - 1 && <span className="text-border">—</span>}
        </li>
      ))}
    </ol>
  );
}
