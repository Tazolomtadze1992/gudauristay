"use client";

import type { ReactNode } from "react";
import * as RadixDialog from "@radix-ui/react-dialog";
import { Drawer } from "vaul";
import { useIsPhone } from "./use-media";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Accessible name; the visible heading lives in `children`. */
  label: string;
  /** Desktop width, e.g. "w-[440px]" (always capped to the screen). Defaults to fitting the content. */
  className?: string;
  children: ReactNode;
};

/**
 * One dialog, two shapes. On phones it is a bottom sheet (Vaul) that follows the finger and closes
 * with a swipe down or a flick; from 640px up it is a centred panel (Radix) that fades and scales
 * in. Both trap focus, hide the page from screen readers, lock scrolling (iPhone too) and close on
 * Escape or a backdrop tap. Children lay out their own header, scroll area and footer: the panel is
 * a flex column capped to the screen height.
 */
export function Dialog({ open, onClose, label, className = "w-max", children }: Props) {
  const phone = useIsPhone();
  const onOpenChange = (next: boolean) => {
    if (!next) onClose();
  };

  if (phone) {
    return (
      <Drawer.Root open={open} onOpenChange={onOpenChange}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 z-[60] bg-black/40" />
          <Drawer.Content
            aria-describedby={undefined}
            className="fixed inset-x-0 bottom-0 z-[60] flex max-h-[94dvh] flex-col rounded-t-3xl border border-transparent bg-surface shadow-pop outline-none"
          >
            <Drawer.Handle className="sheet-handle" />
            <Drawer.Title className="sr-only">{label}</Drawer.Title>
            {children}
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }

  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="dialog-overlay fixed inset-0 z-[60] bg-black/40" />
        <RadixDialog.Content
          aria-describedby={undefined}
          className={`dialog-panel fixed left-1/2 top-1/2 z-[60] flex max-h-[90dvh] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl border border-transparent bg-surface shadow-pop outline-none ${className}`}
        >
          <RadixDialog.Title className="sr-only">{label}</RadixDialog.Title>
          {children}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
