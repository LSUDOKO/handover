import { useEffect } from "react";
import { ScrollTrigger, toTop } from "./motion";

let first = true;
/** The address the browser itself loaded. A reader can leave it before its page has appeared. */
const opened = new URL(performance.getEntriesByType("navigation")[0]?.name ?? location.href)
  .pathname;
let wentBack = false;
window.addEventListener("popstate", () => {
  wentBack = true;
});

/** Names the page, starts it at the top and moves the focus to its heading. */
export function usePage(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);

  useEffect(() => {
    if (!first || location.pathname !== opened) {
      if (!wentBack) toTop();
      document.querySelector<HTMLElement>("main h1")?.focus({ preventScroll: true });
    }
    first = false;
    wentBack = false;
    // Type sets the height of most sections, so the scroll positions wait for it.
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, []);
}
