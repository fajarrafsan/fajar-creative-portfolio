"use client";

import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/**
 * Hydration-safe replacement for Motion's `useReducedMotion`.
 *
 * Motion's hook already answers `true` on the first client render, while the
 * server can only assume `false`. Every component that branches on it then
 * disagrees with the server HTML, and React throws the whole tree away and
 * rebuilds it. This one answers `false` while hydrating and corrects itself
 * straight after.
 */
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
