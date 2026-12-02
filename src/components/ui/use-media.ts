"use client";

import { useSyncExternalStore } from "react";

/** Live result of a media query. Server HTML (and the first render) assume it matches. */
export function useIsWide(query = "(min-width: 768px)") {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => true,
  );
}

/** Below this width, dialogs open as swipeable bottom sheets. */
export const useIsPhone = () => !useIsWide("(min-width: 640px)");
