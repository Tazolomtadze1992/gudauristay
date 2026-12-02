import type { ReactNode } from "react";

/**
 * Grows open and shrinks closed (height can't transition to `auto`, so this animates the grid
 * row from 0fr to 1fr). Closed content is hidden from keyboard and screen readers. Put spacing
 * on the inside: padding in here collapses with it, margin outside would not.
 */
export function Expand({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div className="expand" data-open={open} inert={!open}>
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}
