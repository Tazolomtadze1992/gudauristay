import type { ReactNode } from "react";

/** Crossfades between two icons in the same spot (see .icon-swap in globals.css). */
export function IconSwap({ on, off, onIcon }: { on: boolean; off: ReactNode; onIcon: ReactNode }) {
  return (
    <span className="icon-swap" aria-hidden>
      <span data-shown={!on}>{off}</span>
      <span data-shown={on}>{onIcon}</span>
    </span>
  );
}
