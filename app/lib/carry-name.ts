import type { MouseEvent } from "react";

const TRAVELS = "project-name";

/**
 * On a link to a project page: marks that project's name, so the browser moves
 * it to the title of the page that opens. Browsers without page transitions
 * ignore it. Only one element per page may carry the mark.
 */
export function carryName(event: MouseEvent<HTMLAnchorElement>) {
  // Opens in another tab or window: this page stays, so nothing travels.
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const picked = event.currentTarget.closest(".placard, .next")?.querySelector<HTMLElement>("[data-name]");
  if (!picked) return;

  const names = [...document.querySelectorAll<HTMLElement>("[data-name]")];
  const before = names.map((name) => name.style.viewTransitionName);
  for (const name of names) name.style.viewTransitionName = name === picked ? TRAVELS : "none";

  // The browser may keep this page and show it again on Back. The name then
  // travels back, and after that the page is as it was.
  const restore = () => names.forEach((name, index) => (name.style.viewTransitionName = before[index]));
  window.addEventListener(
    "pagereveal",
    (reveal) => {
      const { viewTransition } = reveal as PageRevealEvent;
      if (viewTransition) void viewTransition.finished.finally(restore);
      else restore();
    },
    { once: true },
  );
}

/** For the title that receives the name. */
export const receivesName = { viewTransitionName: TRAVELS };
